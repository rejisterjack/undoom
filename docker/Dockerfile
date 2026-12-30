FROM python:3.12-slim

WORKDIR /app
COPY pyproject.toml uv.lock README.md LICENSE ARCHITECTURE.md ./
COPY src ./src
COPY examples ./examples
COPY docker/demo-entrypoint.sh /entrypoint.sh
ENV UV_HTTP_TIMEOUT=180 UV_NO_CACHE=1
RUN pip install --timeout 180 --no-cache-dir uv==0.13.17 \
    && uv sync --frozen --no-dev --no-editable \
    && chmod +x /entrypoint.sh

ENV PATH="/app/.venv/bin:$PATH"
ENV PYTHONPATH=/app
ENV UNDOOM_MODEL_PROVIDER=examples.order_lookup.fake:provider
ENV UNDOOM_DEMO_ROOT=/work
VOLUME ["/work"]
ENTRYPOINT ["/entrypoint.sh"]
