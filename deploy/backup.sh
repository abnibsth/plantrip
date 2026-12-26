#!/bin/sh
# Runs inside the `backup` container of compose.yml.
#
#   jadwal            back up now, then once a day (what the container does)
#   sekarang          back up once
#   cek [file]        restore into a throwaway database and compare the rows
#   pulihkan <file>   replace the real database with this backup
set -eu
cd /backups
umask 077

terbaru() { ls -1 plantrip-*.dump 2>/dev/null | tail -n 1; }

sekarang() {
	nama="plantrip-$(date -u +%Y%m%d-%H%M%S).dump"
	# Written under another name first: a backup cut off halfway must never look
	# like a finished one. The explicit `return` is needed because `set -e` does
	# not work inside a function called as `sekarang || ...`.
	if ! pg_dump --format=custom --file="$nama.sebagian"; then
		rm -f "$nama.sebagian"
		return 1
	fi
	mv "$nama.sebagian" "$nama" || return 1
	# Only after a good backup, so failures never eat up the old ones.
	find . -name 'plantrip-*.dump' -mtime "+$BACKUP_KEEP_DAYS" -delete
	echo "backup selesai: $nama ($(wc -c <"$nama") byte)"
}

# Every table with its number of rows.
hitung() {
	psql -d "$1" -At -v ON_ERROR_STOP=1 -c "
		SELECT format('SELECT %L, count(*) FROM %I;', tablename, tablename)
		FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename" |
		psql -d "$1" -At -v ON_ERROR_STOP=1
}

cek() {
	file="${1:-$(terbaru)}"
	[ -n "$file" ] || { echo "belum ada backup" >&2; exit 1; }
	dropdb --if-exists --force plantrip_cek
	createdb plantrip_cek
	trap 'dropdb --if-exists --force plantrip_cek' EXIT
	pg_restore --exit-on-error --no-owner --dbname=plantrip_cek "$file"
	isi="$(hitung plantrip_cek)"
	[ -n "$isi" ] || { echo "GAGAL: $file tidak berisi tabel" >&2; exit 1; }
	echo "$file bisa dipulihkan. Jumlah baris di backup:"
	echo "$isi"
	echo "Jumlah baris sekarang (wajar kalau sudah bertambah):"
	hitung "$PGDATABASE"
}

pulihkan() {
	file="${1:?sebut nama file backupnya}"
	[ -f "$file" ] || { echo "tidak ada file $file di deploy/backups" >&2; exit 1; }
	# Keep what is there now, in case this was the wrong file.
	sekarang
	# One transaction: either everything is replaced or nothing is.
	pg_restore --single-transaction --clean --if-exists --no-owner --dbname="$PGDATABASE" "$file"
	echo "database sekarang berisi $file"
}

case "${1:-}" in
jadwal)
	# As process 1 the shell ignores a stop signal unless it is caught here.
	trap 'exit 0' TERM INT
	while :; do
		# A failed night is reported in the log and tried again the next day.
		sekarang || echo "BACKUP GAGAL" >&2
		sleep 86400 &
		wait $!
	done
	;;
sekarang) sekarang ;;
cek) cek "${2:-}" ;;
pulihkan) pulihkan "${2:-}" ;;
*) echo "pakai: backup.sh jadwal | sekarang | cek [file] | pulihkan <file>" >&2; exit 2 ;;
esac
