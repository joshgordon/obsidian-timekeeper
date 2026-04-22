#!/usr/bin/env bash

export PATH=/usr/local/bin:$PATH

if ! (obsidian --help > /dev/null); then
  exit 1
fi

until (obsidian vault info=size > /dev/null); do
  open /Applications/Obsidian.app
  sleep 1
done

until [[ ! `obsidian vaults` =~ "Vault not found." ]]; do
  open /Applications/Obsidian.app
  sleep 0.5
done

daily_path=$(obsidian daily:path)
full_daily_path=$(obsidian vault info=path)/$daily_path

monthday=$(date +%d)

if ! [ -f "$full_daily_path" ]; then
  obsidian daily
  obsidian property:set path=$daily_path name=start_time value="$(date +%H:%M)"

  if [ "$monthday" -eq 1 ] || [ "$monthday" -eq 16 ]; then
    obsidian open path=Timecard
  fi
  open /Applications/Obsidian.app
fi
