FROM golang:1.23-alpine
RUN adduser -D -u 10001 learner && mkdir -p /workspace && chown learner:learner /workspace
WORKDIR /workspace
USER learner
