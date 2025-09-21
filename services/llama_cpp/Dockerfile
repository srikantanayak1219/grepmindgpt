FROM alpine:3.18 as builder
RUN apk add --no-cache build-base cmake git wget python3 bash
WORKDIR /work
RUN git clone --depth 1 https://github.com/ggerganov/llama.cpp.git /work/llama.cpp
WORKDIR /work/llama.cpp
RUN make -j$(nproc)
FROM alpine:3.18
RUN apk add --no-cache libstdc++ bash python3
WORKDIR /app
COPY --from=builder /work/llama.cpp/bin/ ./bin/
COPY wrapper.py ./wrapper.py
RUN chmod +x wrapper.py
EXPOSE 5000
CMD ["python3","wrapper.py"]
