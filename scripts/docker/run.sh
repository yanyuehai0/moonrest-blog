#!/bin/bash
set -e

IMAGE_NAME="moonrest-blog"
PORT=3000
CONTAINER_NAME="moonrest-blog"

echo "🚀 Starting $IMAGE_NAME container on port $PORT..."

# Check if container already exists and remove it
if docker ps -a --format '{{.Names}}' | grep -q "^${CONTAINER_NAME}$"; then
    echo "📦 Removing existing container: $CONTAINER_NAME"
    docker rm -f $CONTAINER_NAME
fi

# Check if image exists
if ! docker image inspect $IMAGE_NAME > /dev/null 2>&1; then
    echo "❌ Image '$IMAGE_NAME' not found. Please run ./scripts/docker/build.sh first."
    exit 1
fi

# Run container
docker run -d \
    --name $CONTAINER_NAME \
    -p $PORT:$PORT \
    --restart unless-stopped \
    $IMAGE_NAME

echo ""
echo "✅ Container started successfully!"
echo ""
echo "📝 Useful commands:"
echo "   docker logs -f $CONTAINER_NAME  # View logs"
echo "   docker stop $CONTAINER_NAME      # Stop container"
echo "   docker start $CONTAINER_NAME    # Start container"
echo "   docker rm -f $CONTAINER_NAME   # Remove container"
echo ""
echo "🌐 Access at: http://localhost:$PORT"
