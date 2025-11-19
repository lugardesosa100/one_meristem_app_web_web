# templates/_helpers.tpl
{{/* Generate a name using the release name */}}
{{- define "web-app.fullname" -}}
{{ .Release.Name }}-{{ .Values.environment }}
{{- end }}

{{- define "web-app.name" -}}
{{ .Release.Name }}-{{ .Values.environment }}
{{- end }}
