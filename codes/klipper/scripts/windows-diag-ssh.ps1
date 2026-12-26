# MACHINE : poste Windows. Diagnostic de la cle SSH cote Beelink (lecture seule).
param([string]$User = "oli", [string]$Hote = $(if ($env:DUENDER_HOTE) { $env:DUENDER_HOTE } else { "duender.local" }))
$distant = 'ls -ld ~ ~/.ssh ~/.ssh/authorized_keys; wc -l ~/.ssh/authorized_keys; cat -A ~/.ssh/authorized_keys | cut -c1-30; echo ...; cat -A ~/.ssh/authorized_keys | rev | cut -c1-20 | rev; sudo journalctl -u ssh -n 12 --no-pager'
ssh -t "$User@$Hote" $distant
