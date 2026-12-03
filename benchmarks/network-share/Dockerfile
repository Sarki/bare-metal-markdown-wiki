FROM alpine:3.22
RUN apk add --no-cache samba-server iproute2
COPY smb.conf /etc/samba/smb.conf
CMD ["smbd", "--foreground", "--no-process-group", "--debug-stdout"]
