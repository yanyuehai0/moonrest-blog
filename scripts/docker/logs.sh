#!/bin/bash

CONTAINER_NAME="moonrest-blog"

if docker ps -a --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
    echo "📜 Following logs for container: $CONTAINER_NAME"
    docker logs -f $CONTAINER_NAME
else
    echo "❌ Container '$CONTAINER_NAME' is not running."
fi
