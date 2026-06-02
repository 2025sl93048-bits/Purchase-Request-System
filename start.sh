#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# Purchase Request System — one-shot bootstrap & launcher (macOS / Linux).
#
# What this does:
#   1. Verifies (and installs, on macOS Homebrew) the prerequisites:
#        - Java 21, Maven, Node.js (>=18), npm, MySQL 8+
#   2. Ensures MySQL is running and the `purchase_request_db` database exists.
#   3. Builds & runs the Spring Boot backend on http://localhost:8080
#   4. Installs frontend deps (if needed) and runs Vite on http://localhost:5173
#   5. Streams both logs to ./logs/, traps Ctrl+C to stop both cleanly.
#
# Usage:
#   ./start.sh            # default: starts both backend + frontend
#   ./start.sh backend    # backend only
#   ./start.sh frontend   # frontend only
#   ./start.sh stop       # kill anything running on :8080 / :5173
# -----------------------------------------------------------------------------
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
BACKEND_DIR="$ROOT/purchase_request_system"
FRONTEND_DIR="$ROOT/purchase-request-system-app"
LOG_DIR="$ROOT/logs"
mkdir -p "$LOG_DIR"

c_blue() { printf '\033[1;34m%s\033[0m\n' "$*"; }
c_green() { printf '\033[1;32m%s\033[0m\n' "$*"; }
c_yellow() { printf '\033[1;33m%s\033[0m\n' "$*"; }
c_red() { printf '\033[1;31m%s\033[0m\n' "$*"; }

is_mac() { [[ "$(uname -s)" == "Darwin" ]]; }
have() { command -v "$1" >/dev/null 2>&1; }

# -----------------------------------------------------------------------------
# Stop helpers
# -----------------------------------------------------------------------------
stop_port() {
    local port=$1
    local pids
    pids=$(lsof -tiTCP:"$port" -sTCP:LISTEN 2>/dev/null || true)
    if [[ -n "$pids" ]]; then
        c_yellow "Stopping process(es) on port $port: $pids"
        kill $pids 2>/dev/null || true
        sleep 1
        pids=$(lsof -tiTCP:"$port" -sTCP:LISTEN 2>/dev/null || true)
        [[ -n "$pids" ]] && kill -9 $pids 2>/dev/null || true
    fi
}

if [[ "${1:-}" == "stop" ]]; then
    stop_port 8080
    stop_port 5173
    c_green "Stopped backend (8080) and frontend (5173)."
    exit 0
fi

# -----------------------------------------------------------------------------
# Prereq install (macOS via Homebrew; Linux: print instructions)
# -----------------------------------------------------------------------------
ensure_brew() {
    if ! have brew; then
        c_red "Homebrew not found. Install it from https://brew.sh and re-run."
        exit 1
    fi
}

ensure_java() {
    if have java && java -version 2>&1 | grep -qE 'version "(2[1-9]|[3-9][0-9])'; then return; fi
    c_yellow "Java 21+ not found."
    if is_mac; then
        ensure_brew
        c_blue "Installing OpenJDK 21 via Homebrew…"
        brew install openjdk@21
        # Symlink so /usr/libexec/java_home picks it up
        sudo ln -sfn "$(brew --prefix)/opt/openjdk@21/libexec/openjdk.jdk" \
            /Library/Java/JavaVirtualMachines/openjdk-21.jdk 2>/dev/null || true
    else
        c_red "Please install OpenJDK 21+ (e.g. apt-get install openjdk-21-jdk) and re-run."
        exit 1
    fi
}

ensure_maven() {
    if have mvn; then return; fi
    c_yellow "Maven not found."
    if is_mac; then ensure_brew; c_blue "Installing Maven…"; brew install maven
    else c_red "Please install Maven and re-run."; exit 1; fi
}

ensure_node() {
    if have node && [[ "$(node -v | sed 's/v//' | cut -d. -f1)" -ge 18 ]]; then return; fi
    c_yellow "Node.js 18+ not found."
    if is_mac; then ensure_brew; c_blue "Installing Node.js…"; brew install node
    else c_red "Please install Node.js 18+ and re-run."; exit 1; fi
}

ensure_mysql() {
    if have mysql || [[ -x /opt/homebrew/opt/mysql/bin/mysql ]]; then return; fi
    c_yellow "MySQL not found."
    if is_mac; then ensure_brew; c_blue "Installing MySQL…"; brew install mysql
    else c_red "Please install MySQL 8+ and re-run."; exit 1; fi
}

# Resolve a working `mysql` client (Homebrew on Apple Silicon often isn't on PATH)
mysql_cmd() {
    if have mysql; then echo "mysql"
    elif [[ -x /opt/homebrew/opt/mysql/bin/mysql ]]; then echo /opt/homebrew/opt/mysql/bin/mysql
    elif [[ -x /usr/local/opt/mysql/bin/mysql ]]; then echo /usr/local/opt/mysql/bin/mysql
    else echo ""; fi
}

ensure_mysql_running() {
    local mc; mc=$(mysql_cmd)
    [[ -z "$mc" ]] && { c_red "mysql client not found after install"; exit 1; }

    if ! "$mc" -uroot -e 'SELECT 1' >/dev/null 2>&1; then
        c_blue "Starting MySQL service…"
        if is_mac && have brew; then
            brew services start mysql >/dev/null 2>&1 || brew services start mysql@8.4 >/dev/null 2>&1 || true
        elif have systemctl; then
            sudo systemctl start mysql || sudo systemctl start mysqld || true
        fi
        for i in 1 2 3 4 5 6 7 8 9 10; do
            "$mc" -uroot -e 'SELECT 1' >/dev/null 2>&1 && break
            sleep 1
        done
    fi
    "$mc" -uroot -e 'SELECT 1' >/dev/null 2>&1 || {
        c_red "Failed to connect to MySQL as root with empty password. If you set a password, edit purchase_request_system/src/main/resources/application.properties accordingly."
        exit 1
    }

    c_blue "Ensuring database 'purchase_request_db' exists…"
    "$mc" -uroot -e 'CREATE DATABASE IF NOT EXISTS purchase_request_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci' >/dev/null
    c_green "MySQL ready."
}

# -----------------------------------------------------------------------------
# Backend / Frontend launchers
# -----------------------------------------------------------------------------
start_backend() {
    c_blue "==> Backend: building & starting Spring Boot on :8080"
    stop_port 8080
    cd "$BACKEND_DIR"
    nohup mvn -B -q -DskipTests spring-boot:run > "$LOG_DIR/backend.log" 2>&1 &
    BACKEND_PID=$!
    cd "$ROOT"
    c_green "Backend PID=$BACKEND_PID — log: $LOG_DIR/backend.log"

    c_blue "Waiting for backend to come up…"
    for i in $(seq 1 60); do
        # Any HTTP response (incl. 4xx/5xx) means Tomcat is up and serving.
        code=$(curl -s -o /dev/null -w '%{http_code}' http://localhost:8080/api/auth/login -X POST \
                    -H 'Content-Type: application/json' -d '{}' 2>/dev/null || echo 000)
        if [[ "$code" =~ ^[1-5][0-9][0-9]$ ]]; then
            c_green "Backend is up (HTTP $code)."
            return 0
        fi
        sleep 2
    done
    c_red "Backend did not start within 120s. Last 40 log lines:"
    tail -40 "$LOG_DIR/backend.log" || true
    return 1
}

start_frontend() {
    c_blue "==> Frontend: installing deps (if needed) & starting Vite on :5173"
    stop_port 5173
    cd "$FRONTEND_DIR"
    if [[ ! -d node_modules ]]; then
        c_blue "Running npm install…"
        npm install
    fi
    nohup npm run dev > "$LOG_DIR/frontend.log" 2>&1 &
    FRONTEND_PID=$!
    cd "$ROOT"
    c_green "Frontend PID=$FRONTEND_PID — log: $LOG_DIR/frontend.log"

    for i in $(seq 1 30); do
        curl -s -o /dev/null http://localhost:5173/ && { c_green "Frontend is up."; return 0; }
        sleep 1
    done
    c_red "Frontend did not start within 30s. Last 40 log lines:"
    tail -40 "$LOG_DIR/frontend.log" || true
    return 1
}

cleanup() {
    c_yellow "\nShutting down…"
    stop_port 8080
    stop_port 5173
    exit 0
}

# -----------------------------------------------------------------------------
# Main
# -----------------------------------------------------------------------------
MODE="${1:-all}"

c_blue "=== Purchase Request System bootstrap ==="

ensure_java
ensure_maven
ensure_node
ensure_mysql
ensure_mysql_running

case "$MODE" in
    backend)  start_backend  ;;
    frontend) start_frontend ;;
    all)
        start_backend
        start_frontend
        ;;
    *) c_red "Unknown mode: $MODE (use: backend|frontend|all|stop)"; exit 1 ;;
esac

trap cleanup INT TERM

cat <<EOF

$(c_green '✔ All services running.')
  Backend  → http://localhost:8080  (logs: $LOG_DIR/backend.log)
  Frontend → http://localhost:5173  (logs: $LOG_DIR/frontend.log)

Press Ctrl+C to stop both, or run:  ./start.sh stop
Tailing logs (Ctrl+C to stop)…

EOF

# Tail logs so the user sees activity. Don't fail if a log is missing.
tail -n 0 -f "$LOG_DIR/backend.log" "$LOG_DIR/frontend.log" 2>/dev/null || sleep infinity
