# templates/_helpers.tpl
#{{/* Generate a name using the release name */}}
#{{- define "web-app.fullname" -}}
#{{ .Release.Name }}-{{ .Values.environment }}
#{{- end }}
#
#{{- define "web-app.name" -}}
#{{ .Release.Name }}-{{ .Values.environment }}
#{{- end }}


# templates/_helpers.tpl
{{/* Generate a name using the release name */}}
{{- define "web-app.fullname" -}}
{{ .Release.Name }}-{{ .Values.environment }}
{{- end }}

{{- define "web-app.name" -}}
{{ .Release.Name }}-{{ .Values.environment }}
{{- end }}

{{/* Common labels */}}
{{- define "web-app.labels" -}}
app: {{ include "web-app.name" . }}
environment: {{ .Values.environment }}
app.kubernetes.io/name: {{ include "web-app.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{- end }}

{{/* Selector labels */}}
{{- define "web-app.selectorLabels" -}}
app: {{ include "web-app.name" . }}
{{- end }}
