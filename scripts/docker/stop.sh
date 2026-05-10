#!/bin/bash
set -e

CONTAINER_NAME="moonrest-blog"

if docker ps -a --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
    echo "🛑 Stopping container: $CONTAINER_NAME"
    docker rm -f $CONTAINER_NAME
    echo "✅ Container stopped and removed."
else
    echo "ℹ️  Container '$CONTAINER_NAME' is not running."
fi
