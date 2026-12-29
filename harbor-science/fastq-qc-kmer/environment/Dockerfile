FROM python:3.12-slim
# Agent harness (mini-swe-agent) is pre-installed so the agent phase needs no network;
# the task itself runs with network_mode = "no-network".
RUN apt-get update && apt-get install -y --no-install-recommends curl git build-essential && rm -rf /var/lib/apt/lists/*
WORKDIR /workspace
COPY data/ /workspace/
RUN chmod -R a+rwx /workspace
RUN pip install --no-cache-dir mini-swe-agent==3.1.0
CMD ["bash"]
