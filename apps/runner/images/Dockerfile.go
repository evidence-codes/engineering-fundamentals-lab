# Sandbox image for Go exercises. Runs as an unprivileged user with no network.
FROM golang:1.24-alpine
ENV GOTOOLCHAIN=local GOFLAGS=-mod=mod CGO_ENABLED=0 GOCACHE=/opt/gocache GOPATH=/tmp/gopath
# Pre-compile the standard library packages used by the curriculum so each run only compiles learner code.
COPY apps/runner/images/go-warm /opt/go-warm
RUN cd /opt/go-warm && go test -count=1 ./... && go vet ./... && chmod -R a+rX /opt/gocache && rm -rf /opt/go-warm /tmp/gopath
RUN adduser -D -u 10001 learner
USER 10001:10001
WORKDIR /tmp
