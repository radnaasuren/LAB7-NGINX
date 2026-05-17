FROM nginx:alpine

COPY nginx-default.conf /etc/nginx/conf.d/default.conf
COPY . /usr/share/nginx/html
RUN rm -f /usr/share/nginx/html/nginx-default.conf

EXPOSE 80
