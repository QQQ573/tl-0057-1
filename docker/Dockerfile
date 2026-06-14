FROM nginx:alpine

LABEL maintainer="game-dev@example.com"
LABEL description="华莱士后厨隐患排查游戏 Web 服务器"

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf

RUN apk add --no-cache curl

RUN mkdir -p /usr/share/nginx/html && \
    chmod 755 /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD curl -f http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
