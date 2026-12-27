FROM nginx:alpine

# Copiar configuracion de Nginx para escuchar en el puerto 8080 (Cloud Run)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copiar UNICAMENTE index.html para asegurar que no se incluya ningun detalle de cuenta
COPY public/index.html /usr/share/nginx/html/index.html

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]
