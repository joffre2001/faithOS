#!/bin/sh
set -e
export DB_URL="jdbc:$(echo "$DATABASE_URL" | sed -E 's#^postgres(ql)?://[^@]*@#postgresql://#')"

set -- java -XX:TieredStopAtLevel=1 -Xss512k -jar /app/app.jar

# A mounted persistent disk is owned by root. When started as root, make the
# upload directory writable by the app user, then drop privileges.
if [ "$(id -u)" = "0" ]; then
    if [ -n "$FILE_UPLOAD_DIR" ]; then
        mkdir -p "$FILE_UPLOAD_DIR"
        chown -R faithos:faithos "$FILE_UPLOAD_DIR"
    fi
    exec setpriv --reuid=faithos --regid=faithos --init-groups "$@"
fi

exec "$@"
