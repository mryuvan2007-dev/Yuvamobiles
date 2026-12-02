# Production Dockerfile for Yuva Mobiles
FROM python:3.12-slim

WORKDIR /app

# Copy all application files
COPY . /app

# Expose HTTP port (Render, Railway, Fly.io, Cloud Run set $PORT dynamically)
ENV PORT=8000
EXPOSE 8000

# Run multi-threaded production server
CMD ["python", "server.py"]
