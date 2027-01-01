#!/usr/bin/env python3
"""
Vektor IA (Vortex IA) — Viral Reels 2.0 Studio Factory
Renders 1080x1920 animated UI Reels (WhatsApp Live Chat, Invoice Laser Scanner,
AI Prompt Terminal, Split Before/After, ROI Shock Counter) with:
  - Native Uruguayan Spanish neural voiceover (es-UY-MateoNeural / es-UY-ValentinaNeural)
  - Kinetic word-by-word highlighted subtitles synced to exact speech duration
  - Studio B2B royalty-free background music ducked cleanly under voice (-14 LUFS master)
  - Zero-cost, infinitely scalable, deterministic frame-exact rendering via Playwright + FFmpeg
"""

import asyncio
import json
import math
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

import edge_tts
from playwright.sync_api import sync_playwright

ROOT = Path("/home/antigravity/epascaleti-ctrl/vektor-agents-hub")
PUB_DIR = ROOT / "public" / "marketing"
DIST_DIR = ROOT / "dist" / "marketing"
MUSIC_DIR = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "d79d7e24-87e8-4685-98a2-621cc406de84/scratch/music"
)
SCRATCH = Path(
    "/home/antigravity/.gemini/jetski/brain/v1/default/jetski_remote_agents_3p_devbox/"
    "d79d7e24-87e8-4685-98a2-621cc406de84/scratch/viral_v2"
)
SCRATCH.mkdir(parents=True, exist_ok=True)
PUB_DIR.mkdir(parents=True, exist_ok=True)

FPS = 20

REELS_SPEC = [
    {
        "id": "viral_01_whatsapp_23hs",
        "filename": "viral_01_whatsapp_23hs.mp4",
        "template": "whatsapp_live",
        "voice": "es-UY-MateoNeural",
        "accent": "#10b981",
        "accent2": "#38bdf8",
        "music": ("623", 24),
        "badge": "DEMO EN VIVO · 23:14 HS",
        "hook_title": "Cliente escribe a las 23:14 hs...",
        "keyword": "GUIA",
        "cta_line": "Comentá GUIA y te paso los guiones gratis",
        "narration": [
            "Mirá lo que pasa cuando un cliente escribe a las once de la noche y tenés un Agente de IA real.",
            "En tres segundos responde con tus precios, filtra si es comprador real y manda la cotización al correo.",
            "Sin que vos toques el celular, queda la reunión agendada directo en tu calendario.",
            "Comentá GUIA y te paso gratis las plantillas y el link para probarlo en vivo."
        ],
        "payload": {
            "contact": "Vektor IA · Ventas 24/7",
            "time": "23:14",
            "messages": [
                {"from": "user", "text": "Hola! Busco automatizar ventas y facturas en mi empresa. Cuánto sale?", "at": 0.08},
                {"from": "typing", "at": 0.22, "until": 0.30},
                {"from": "bot", "text": "¡Hola! Arrancás con Piloto Acotado de 14 días (10 de armado + 4 en vivo). ¿A qué correo te envío la cotización?", "at": 0.30},
                {"from": "user", "text": "gerencia@empresa.com.uy — Podemos hablar el jueves?", "at": 0.50},
                {"from": "bot", "text": "✅ Cotización enviada a tu correo y reunión confirmada: Jueves 10:30 hs.", "at": 0.66, "pill": "📅 REUNIÓN AGENDADA + MAIL ENVIADO"}
            ]
        },
        "title": "Viral #01 — Cliente escribe a las 23:14 hs (Demo WhatsApp IA en vivo)",
        "caption": "Mirá lo que pasa cuando un cliente escribe a las 23:14 hs y tu empresa tiene un Agente de IA real (no un bot de menú) 👇\n\nEn menos de 20 segundos:\n✅ Responde natural con tus precios y manual de ventas\n✅ Envía la cotización formal directo al correo\n✅ Agenda la reunión sola en tu calendario\n\n🎁 Comentá GUIA y te paso gratis el Pack de Guiones WhatsApp 24/7 + acceso a la demo en vivo.\n🔗 También podés descargarlo ya en https://vektor-agents.cloud.run/recursos\n\n#InteligenciaArtificial #WhatsAppBusiness #Ventas247 #AgentesIA #EmpresasUruguay #VektorIA #VortexIA"
    },
    {
        "id": "viral_02_prompts_ventas_whatsapp",
        "filename": "viral_02_prompts_ventas_whatsapp.mp4",
        "template": "prompt_terminal",
        "voice": "es-UY-ValentinaNeural",
        "accent": "#38bdf8",
        "accent2": "#a78bfa",
        "music": ("371", 32),
        "badge": "GUARDÁ ESTE PROMPT · VENTAS",
        "hook_title": "Cuando te dicen 'está caro' por WhatsApp",
        "keyword": "PROMPTS",
        "cta_line": "Comentá PROMPTS y bajá los 25 gratis",
        "narration": [
            "Guardá este prompt para cuando un cliente te dice que está caro por WhatsApp.",
            "Copiá esta estructura exacta en tu IA: nunca bajes el precio de entrada, convertí el costo en ahorro mensual.",
            "En cuatro segundos te redacta una respuesta empática que cierra con dos opciones de horario.",
            "Comentá PROMPTS y te regalo el pack completo con veinticinco prompts probados para empresas."
        ],
        "payload": {
            "prompt_header": "PROMPT #04 — OBJECIÓN DE PRECIO B2B",
            "prompt_text": "Actuá como cerrador B2B consultivo. El cliente dijo 'me parece caro'. Respondé en 3 líneas cortas por WhatsApp: 1) Validá su duda, 2) Compará el costo contra las horas y ventas perdidas hoy, 3) Cerrá ofreciendo 2 horarios para una demo de 15 min.",
            "output_title": "RESPUESTA GENERADA EN 3 SEG:",
            "output_text": "\"Te entiendo perfecto. Por eso no pedimos contratos largos: en 14 días medimos cuántas ventas recuperás. ¿Lo vemos 15 min mañana a las 10 o a las 16 hs?\""
        },
        "title": "Viral #02 — Prompt IA para responder 'está caro' por WhatsApp",
        "caption": "Guardá este video 📌 La próxima vez que te digan 'está caro' por WhatsApp, no bajes el precio: usá este prompt.\n\nLo incluimos junto a otros 24 prompts listos para copiar y pegar (ventas, seguimiento 48h, auditoría de costos y atención al cliente).\n\n🎁 Comentá PROMPTS y te paso el Pack de 25 Prompts IA para Empresas 100 % GRATIS.\n🔗 Descarga directa: https://vektor-agents.cloud.run/recursos\n\n#PromptsIA #VentasWhatsApp #ChatGPTParaEmpresas #VektorIA #VortexIA #NegociosLATAM #Uruguay"
    },
    {
        "id": "viral_03_escaner_facturas_iva",
        "filename": "viral_03_escaner_facturas_iva.mp4",
        "template": "invoice_scanner",
        "voice": "es-UY-MateoNeural",
        "accent": "#10b981",
        "accent2": "#f43f5e",
        "music": ("726", 24),
        "badge": "ESCÁNER IA EN VIVO · < 1 SEG",
        "hook_title": "3 fugas invisibles en tus facturas",
        "keyword": "AUDITOR",
        "cta_line": "Comentá AUDITOR y probalo 100% GRATIS",
        "narration": [
            "El noventa por ciento de las empresas pierde plata todos los meses en facturas de proveedores sin darse cuenta.",
            "Mirá cómo nuestro escáner de IA revisa cientos de comprobantes en menos de un segundo.",
            "Detecta al instante facturas duplicadas, diferencias de IVA veintidós por ciento y desvíos contra órdenes de compra.",
            "Comentá AUDITOR y te paso el link para auditar tu propio Excel cien por ciento gratis hoy."
        ],
        "payload": {
            "counter_label": "FUGAS DETECTADAS EN 0.8 SEG",
            "counter_target": 4280,
            "rows": [
                {"code": "FC-9041", "vendor": "Logística Sur SA", "amount": "USD 1.850", "status": "OK"},
                {"code": "FC-9042", "vendor": "Distribuidora Alfa", "amount": "USD 1.480", "status": "ALERT", "tag": "DUPLICADA"},
                {"code": "FC-9043", "vendor": "Insumos Río", "amount": "USD 2.910", "status": "ALERT", "tag": "IVA 22% ERR"},
                {"code": "FC-9044", "vendor": "Servicios Norte", "amount": "USD 940", "status": "OK"},
                {"code": "FC-9045", "vendor": "Tech Import UY", "amount": "USD 2.160", "status": "ALERT", "tag": "DESVÍO +18%"}
            ]
        },
        "title": "Viral #03 — Escáner IA detecta USD 4.280 en errores de facturas en <1 seg",
        "caption": "¿Cuánta plata se te escapa cada año en facturas duplicadas o diferencias de IVA sin que nadie lo note? 💸\n\nSubís tu planilla CSV/Excel y el Auditor de Vektor IA revisa cientos de comprobantes en menos de 1 segundo.\n\n🎁 Comentá AUDITOR y te paso el acceso 100 % GRATIS + la plantilla lista para probarlo.\n🔗 Link directo: https://vektor-agents.cloud.run/recursos\n\n#FinanzasEmpresariales #Contabilidad #IVA #AuditorIA #PyMEsUruguay #VektorIA #VortexIA"
    },
    {
        "id": "viral_04_mandale_a_tu_socio",
        "filename": "viral_04_mandale_a_tu_socio.mp4",
        "template": "split_before_after",
        "voice": "es-UY-ValentinaNeural",
        "accent": "#f43f5e",
        "accent2": "#10b981",
        "music": ("744", 16),
        "badge": "MANDALE ESTO A TU SOCIO",
        "hook_title": "Sin IA vs Con Agente IA a las 22:45",
        "keyword": "GUIA",
        "cta_line": "Enviáselo a tu socio y comentá GUIA",
        "narration": [
            "Mandale este video al socio que todavía contesta WhatsApps de clientes a las once de la noche.",
            "Sin IA: catorce chats sin leer, precios pasados tarde y tres clientes que ya le compraron a la competencia.",
            "Con un Agente de IA: cada consulta se atiende en cuatro segundos, recibe cotización y agenda reunión sola.",
            "Enviáselo ahora y comentá GUIA para descargar el sistema completo gratis."
        ],
        "payload": {
            "before_badge": "❌ SIN AGENTE IA · 22:45 HS",
            "before_items": [
                "14 mensajes sin leer hasta mañana",
                "Cliente se enfría y compra en otro lado",
                "Dueño estresado respondiendo de noche"
            ],
            "before_stat": "-USD 2.400 / mes perdidos",
            "after_badge": "✅ CON VEKTOR IA · 22:45 HS",
            "after_items": [
                "Respuesta humana natural en 4 segundos",
                "Cotización enviada al correo al instante",
                "Reunión agendada para mañana 10:00 hs"
            ],
            "after_stat": "+38 % más cierres 24/7"
        },
        "title": "Viral #04 — Mandale esto al socio que contesta WhatsApps a las 23 hs",
        "caption": "Etiquetá o mandale por DM este video al socio/amigo que todavía responde presupuestos a las 11 de la noche 😅📲\n\nLa diferencia entre perder ventas fuera de horario y amanecer con reuniones ya agendadas es un solo sistema.\n\n🎁 Comentá GUIA y te paso gratis la Guía de Automatización WhatsApp 24/7.\n🔗 https://vektor-agents.cloud.run/recursos\n\n#Emprendedores #DueñosDeNegocio #WhatsAppBusiness #ProductividadIA #VektorIA #VortexIA #Uruguay"
    },
    {
        "id": "viral_05_prompt_seguimiento_48h",
        "filename": "viral_05_prompt_seguimiento_48h.mp4",
        "template": "prompt_terminal",
        "voice": "es-UY-MateoNeural",
        "accent": "#fbbf24",
        "accent2": "#10b981",
        "music": ("766", 16),
        "badge": "COPIÁ ESTE MENSAJE · +80% CIERRES",
        "hook_title": "El mensaje de 48 horas que revive presupuestos",
        "keyword": "PROMPTS",
        "cta_line": "Comentá PROMPTS y bajá las 25 plantillas",
        "narration": [
            "El ochenta por ciento de las ventas se cierra después del primer seguimiento, pero casi nadie lo hace.",
            "Si mandaste un presupuesto y te clavaron el visto, nunca escribas preguntando si lo pudieron ver.",
            "Usá este mensaje automático a las cuarenta y ocho horas: directo, sin presión y con puerta de salida elegante.",
            "Comentá PROMPTS y te paso las veinticinco plantillas de ventas y seguimiento gratis."
        ],
        "payload": {
            "prompt_header": "SEGUIMIENTO AUTOMÁTICO 48 HS (SIN SER PESADO)",
            "prompt_text": "Regla de oro: nunca preguntes '¿pudiste ver el presupuesto?'. Usá un disparador de cierre rápido con 2 opciones binarias que el cliente responde en 5 segundos.",
            "output_title": "PLANTILLA LISTA PARA COPIAR:",
            "output_text": "\"Hola [Nombre], ¿cómo venís con esto? Te escribo rápido para saber si avanzamos con el piloto esta semana o preferís que lo dejemos para el mes que viene. ¡Cero problema!\""
        },
        "title": "Viral #05 — El mensaje automático de 48 h que revive presupuestos en visto",
        "caption": "Guardá esta plantilla 📌 El 80 % de los presupuestos se enfrían porque nadie hace seguimiento a las 48 horas.\n\nLo mejor: con Vektor IA ese seguimiento se envía SOLO a las 48 h si el cliente no agendó.\n\n🎁 Comentá PROMPTS y descargá gratis las 25 Plantillas + Prompts de Ventas IA.\n🔗 https://vektor-agents.cloud.run/recursos\n\n#VentasB2B #SeguimientoComercial #CRM #AutomatizacionVentas #VektorIA #VortexIA"
    },
    {
        "id": "viral_06_demo_inmobiliaria_vivo",
        "filename": "viral_06_demo_inmobiliaria_vivo.mp4",
        "template": "whatsapp_live",
        "voice": "es-UY-ValentinaNeural",
        "accent": "#38bdf8",
        "accent2": "#10b981",
        "music": ("744", 28),
        "badge": "CASO REAL · INMOBILIARIAS",
        "hook_title": "Domingo 21:40 hs: llega un comprador calificado",
        "keyword": "DEMO",
        "cta_line": "Comentá DEMO y probalo en tu celular",
        "narration": [
            "Domingo nueve y cuarenta de la noche: alguien ve tu propiedad publicada y escribe por WhatsApp.",
            "Si contestás el lunes al mediodía, ya coordinó visita con otra inmobiliaria.",
            "Mirá cómo el Agente de Vektor IA filtra zona, presupuesto y deja la visita confirmada en el acto.",
            "Comentá DEMO y probá ahora mismo cómo respondería en tu negocio."
        ],
        "payload": {
            "contact": "Inmobiliaria · Agente IA 24/7",
            "time": "Dom 21:40",
            "messages": [
                {"from": "user", "text": "Hola! Sigue disponible el apto de 2 dorm en Pocitos? Aceptan banco?", "at": 0.08},
                {"from": "typing", "at": 0.22, "until": 0.30},
                {"from": "bot", "text": "¡Hola! Sí, sigue disponible (USD 215.000, apto crédito bancario y cochera). ¿Buscás para vivienda o inversión?", "at": 0.30},
                {"from": "user", "text": "Vivienda, ya tengo crédito preaprobado. Quiero verlo mañana!", "at": 0.50},
                {"from": "bot", "text": "¡Excelente! Tengo libre mañana Lunes 11:00 o 17:30 hs. ¿Cuál te queda mejor y te paso ubicación?", "at": 0.66, "pill": "🏠 LEAD CALIFICADO + VISITA AGENDADA"}
            ]
        },
        "title": "Viral #06 — Demo en vivo: Inmobiliaria agendando visitas un domingo 21:40 hs",
        "caption": "En inmobiliarias, clínicas y automotrices, el primero que responde bien en menos de 1 minuto se queda con el cliente ⚡\n\nMirá esta conversación real de cómo un Agente IA filtra presupuesto, valida crédito y agenda la visita solo un domingo a la noche.\n\n🎁 Comentá DEMO y te paso el acceso para chatear en vivo con nuestro Agente.\n🔗 https://vektor-agents.cloud.run/recursos\n\n#InmobiliariasUruguay #RealEstateLATAM #WhatsAppIA #Ventas247 #VektorIA #VortexIA"
    },
    {
        "id": "viral_07_dato_42pct_ventas",
        "filename": "viral_07_dato_42pct_ventas.mp4",
        "template": "roi_counter",
        "voice": "es-UY-MateoNeural",
        "accent": "#38bdf8",
        "accent2": "#fbbf24",
        "music": ("32", 32),
        "badge": "DATO QUE DUELE · VENTAS 2027",
        "hook_title": "42 % de tus clientes escriben fuera de horario",
        "keyword": "GUIA",
        "cta_line": "Guardalo y comentá GUIA para calcular tu ROI",
        "narration": [
            "Cuarenta y dos por ciento de las consultas comerciales por WhatsApp llegan cuando tu oficina ya cerró.",
            "Si perdés apenas cinco ventas chicas por mes por responder tarde, son más de diez mil dólares al año que regalás.",
            "Con un piloto de catorce días activás atención veinticuatro siete y medís el retorno real antes de escalar.",
            "Guardá este video y comentá GUIA para usar nuestra calculadora de retorno gratis."
        ],
        "payload": {
            "big_num": "42%",
            "big_label": "DE CONSULTAS LLEGAN FUERA DE HORARIO",
            "bars": [
                {"label": "Respuesta < 1 min", "pct": 92, "val": "3.9x cierres", "color": "#10b981"},
                {"label": "Respuesta en 1 hora", "pct": 41, "val": "-59 % interés", "color": "#fbbf24"},
                {"label": "Al día siguiente", "pct": 14, "val": "Se fue a otro", "color": "#f43f5e"}
            ],
            "footer_pill": "Calculadora ROI gratis en vektor-agents.cloud.run"
        },
        "title": "Viral #07 — El 42 % de tus consultas llega fuera de horario (dato ROI)",
        "caption": "Guardá este dato 📊 El 42 % de las consultas por WhatsApp llegan entre las 19:00 y las 09:00 o fines de semana.\n\nResponder en menos de 1 minuto multiplica casi x4 la probabilidad de cierre.\n\n🎁 Comentá GUIA y calculá gratis cuánta plata estás dejando en la mesa + descargá la guía 24/7.\n🔗 https://vektor-agents.cloud.run/recursos\n\n#MarketingB2B #DatosDeVentas #ROI #EmpresasUruguay #VektorIA #VortexIA"
    },
    {
        "id": "viral_08_estudio_contable_escaner",
        "filename": "viral_08_estudio_contable_escaner.mp4",
        "template": "invoice_scanner",
        "voice": "es-UY-ValentinaNeural",
        "accent": "#a78bfa",
        "accent2": "#10b981",
        "music": ("766", 24),
        "badge": "ESTUDIOS CONTABLES · URUGUAY",
        "hook_title": "200 facturas + IVA 22 % auditadas en 1 seg",
        "keyword": "AUDITOR",
        "cta_line": "Comentá AUDITOR y probalo gratis con tu Excel",
        "narration": [
            "Si tenés un estudio contable o área administrativa en Uruguay, mirá cómo ahorrar quince horas por semana.",
            "En vez de cruzar facturas y tasas de IVA veintidós por ciento a mano, cargás el archivo y el agente lo audita en un segundo.",
            "Te entrega la lista exacta de duplicados, errores fiscales y alertas listas para corregir antes del cierre.",
            "Comentá AUDITOR y probá la herramienta gratis hoy mismo en nuestra web."
        ],
        "payload": {
            "counter_label": "HORAS AHORRADAS AL MES / ESTUDIO",
            "counter_target": 64,
            "counter_prefix": "+",
            "counter_suffix": " HS",
            "rows": [
                {"code": "RUT 21458", "vendor": "Proveedor A — IVA 22%", "amount": "$U 84.200", "status": "OK"},
                {"code": "RUT 21902", "vendor": "Proveedor B — IVA 10%", "amount": "$U 41.500", "status": "ALERT", "tag": "TASA ERR"},
                {"code": "RUT 21458", "vendor": "Proveedor A — Repetida", "amount": "$U 84.200", "status": "ALERT", "tag": "DUPLICADA"},
                {"code": "RUT 21011", "vendor": "Proveedor C — Exento", "amount": "$U 29.800", "status": "OK"},
                {"code": "RUT 21774", "vendor": "Proveedor D — Total", "amount": "$U 63.100", "status": "ALERT", "tag": "DIF. NETO"}
            ]
        },
        "title": "Viral #08 — Estudios Contables Uruguay: auditá 200 facturas e IVA 22% en 1 seg",
        "caption": "Contadores y administradores en Uruguay 🇺🇾: dejá de quemar horas revisando facturas y tasas de IVA 22 % / 10 % línea por línea.\n\nProbá nuestro Auditor de Facturas con tu propia planilla CSV/Excel — es 100 % gratis.\n\n🎁 Comentá AUDITOR y te paso el acceso directo + plantilla de prueba.\n🔗 https://vektor-agents.cloud.run/recursos\n\n#ContadoresUruguay #EstudiosContables #IVA22 #FinTechUY #VektorIA #VortexIA"
    },
    {
        "id": "viral_09_bot_vs_agente_ia",
        "filename": "viral_09_bot_vs_agente_ia.mp4",
        "template": "split_before_after",
        "voice": "es-UY-MateoNeural",
        "accent": "#f43f5e",
        "accent2": "#38bdf8",
        "music": ("371", 36),
        "badge": "NO ES UN CHATBOT COMÚN",
        "hook_title": "Bot 'marque 1' vs Agente de IA real",
        "keyword": "DEMO",
        "cta_line": "Comentá DEMO y hablale vos mismo al Agente",
        "narration": [
            "Por qué todos los clientes odian los bots viejos de marque uno y se quedan hablando con un Agente de IA real.",
            "El bot viejo se traba si le preguntás algo distinto, repite menús y hace que tu cliente cierre el chat.",
            "Un Agente de IA entiende contexto, responde natural en español, manda cotizaciones por correo y agenda solo.",
            "Comentá DEMO y te paso nuestro WhatsApp para que lo pongas a prueba vos mismo."
        ],
        "payload": {
            "before_badge": "🤖 BOT VIEJO ('MARQUE 1')",
            "before_items": [
                "\"No entendí su respuesta. Marque 1\"",
                "No sabe precios ni calcula presupuestos",
                "Frustra al cliente y mata la venta"
            ],
            "before_stat": "71 % abandona el chat",
            "after_badge": "⚡ AGENTE VEKTOR IA (GEMINI)",
            "after_items": [
                "Conversa natural como tu mejor vendedor",
                "Cotiza en segundos y envía mail formal",
                "Agenda directo en tu calendario 24/7"
            ],
            "after_stat": "Piloto real en 14 días"
        },
        "title": "Viral #09 — Por qué los clientes odian los bots 'marque 1' vs Agente IA real",
        "caption": "La gente NO odia la automatización: odia los bots rígidos que dicen 'no entendí su consulta, marque 1' 🤦‍♂️\n\nUn Agente de IA real entrenado con tu manual de ventas conversa natural, cotiza y agenda solo.\n\n🎁 Comentá DEMO y probalo ahora mismo chateando con nuestro agente oficial.\n🔗 https://vektor-agents.cloud.run/recursos\n\n#ChatbotVsIA #AgentesIA #ExperienciaCliente #WhatsAppBusiness #VektorIA #VortexIA"
    },
    {
        "id": "viral_10_partner_ingresos_ia",
        "filename": "viral_10_partner_ingresos_ia.mp4",
        "template": "roi_counter",
        "voice": "es-UY-ValentinaNeural",
        "accent": "#10b981",
        "accent2": "#a78bfa",
        "music": ("623", 36),
        "badge": "PROGRAMA PARTNER · 15% A 20% USD",
        "hook_title": "Sumá ingresos recurrentes con IA sin programar",
        "keyword": "PARTNER",
        "cta_line": "Comentá PARTNER y recibí el kit de comisiones",
        "narration": [
            "¿Tenés una agencia, estudio contable o consultora con clientes empresas?",
            "Podés vender soluciones de Inteligencia Artificial con tu propia cartera sin programar ni una sola línea de código.",
            "Nosotros implementamos y damos soporte, y vos cobrás entre quince y veinte por ciento recurrente todos los meses en dólares.",
            "Comentá PARTNER y te enviamos la tabla exacta de comisiones y el kit comercial."
        ],
        "payload": {
            "big_num": "20%",
            "big_label": "COMISIÓN RECURRENTE MENSUAL EN USD",
            "bars": [
                {"label": "3 empresas activas", "pct": 35, "val": "USD 600+/mes", "color": "#38bdf8"},
                {"label": "6 empresas activas", "pct": 65, "val": "USD 1.400+/mes", "color": "#a78bfa"},
                {"label": "10 empresas activas", "pct": 95, "val": "USD 2.600+/mes", "color": "#10b981"}
            ],
            "footer_pill": "Nosotros implementamos · Vos cobrás mes a mes"
        },
        "title": "Viral #10 — Programa Partner: ganá 15%–20% mensual recurrente en USD con IA",
        "caption": "Si tenés agencia de marketing, estudio contable o consultora B2B, ya tenés lo más difícil: la confianza de tus clientes 🤝\n\nCon el Programa Partner de Vektor IA (Vortex IA) nosotros armamos y mantenemos los Agentes IA, y vos cobrás 15 % a 20 % recurrente mensual en USD.\n\n🎁 Comentá PARTNER y te enviamos la estructura comercial.\n🔗 https://vektor-agents.cloud.run/recursos\n\n#AgenciasMarketing #EstudiosContables #PartnersB2B #NegociosIA #VektorIA #VortexIA"
    }
]


HTML_TEMPLATE = r"""<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1080px; height: 1920px; overflow: hidden;
    font-family: 'DejaVu Sans', system-ui, -apple-system, sans-serif;
    background: #070b14; color: #f8fafc; position: relative;
  }
  .bg-grid {
    position: absolute; inset: 0;
    background-image:
      radial-gradient(circle at 20% 18%, var(--accent-glow) 0%, transparent 48%),
      radial-gradient(circle at 82% 76%, var(--accent2-glow) 0%, transparent 45%),
      linear-gradient(rgba(148,163,184,0.06) 1px, transparent 1px),
      linear-gradient(90deg, rgba(148,163,184,0.06) 1px, transparent 1px);
    background-size: 100% 100%, 100% 100%, 64px 64px, 64px 64px;
  }
  .top-progress {
    position: absolute; top: 0; left: 0; right: 0; height: 12px;
    background: rgba(255,255,255,0.08); z-index: 50;
  }
  .top-progress-fill {
    height: 100%; width: 0%;
    background: linear-gradient(90deg, var(--accent), var(--accent2));
  }
  .header {
    position: absolute; top: 82px; left: 64px; right: 64px;
    display: flex; flex-direction: column; align-items: center; gap: 22px; z-index: 20;
  }
  .badge {
    display: inline-flex; align-items: center; gap: 14px;
    padding: 14px 34px; border-radius: 999px;
    background: rgba(15, 23, 42, 0.85);
    border: 2.5px solid var(--accent);
    color: var(--accent); font-size: 28px; font-weight: 800; letter-spacing: 2px;
    box-shadow: 0 0 32px var(--accent-glow);
  }
  .live-dot {
    width: 16px; height: 16px; border-radius: 50%; background: var(--accent);
    box-shadow: 0 0 18px var(--accent);
  }
  .hook-title {
    text-align: center; font-size: 56px; font-weight: 900; line-height: 1.12;
    letter-spacing: -1px; color: #ffffff;
    text-shadow: 0 8px 28px rgba(0,0,0,0.65);
    padding: 0 10px;
  }

  /* STAGE AREA (center interactive visual) */
  .stage {
    position: absolute; top: 320px; left: 56px; right: 56px; height: 855px;
    display: flex; align-items: center; justify-content: center; z-index: 15;
  }

  /* TEMPLATE 1: WHATSAPP LIVE */
  .phone-frame {
    width: 930px; height: 840px; border-radius: 42px;
    background: #0b141a; border: 3px solid rgba(148,163,184,0.28);
    box-shadow: 0 30px 90px rgba(0,0,0,0.7), 0 0 60px var(--accent-glow);
    overflow: hidden; display: flex; flex-direction: column;
  }
  .wa-top {
    background: #1f2c34; padding: 22px 30px;
    display: flex; align-items: center; gap: 20px; border-bottom: 1px solid rgba(255,255,255,0.08);
  }
  .wa-avatar {
    width: 64px; height: 64px; border-radius: 50%;
    background: linear-gradient(135deg, var(--accent), var(--accent2));
    display: flex; align-items: center; justify-content: center;
    font-size: 30px; font-weight: 900; color: #07111a;
  }
  .wa-name { font-size: 30px; font-weight: 800; color: #fff; }
  .wa-status { font-size: 22px; color: #10b981; font-weight: 700; margin-top: 3px; }
  .wa-time-chip {
    margin-left: auto; background: rgba(16,185,129,0.16); color: #34d399;
    padding: 9px 20px; border-radius: 999px; font-size: 23px; font-weight: 800;
  }
  .wa-body {
    flex: 1; padding: 24px 28px; display: flex; flex-direction: column; gap: 15px;
    background: radial-gradient(circle at 50% 50%, rgba(16,185,129,0.05), transparent 70%);
  }
  .wa-msg {
    max-width: 86%; padding: 18px 24px; border-radius: 24px;
    font-size: 27px; line-height: 1.3; font-weight: 600;
    opacity: 0; transform: translateY(20px) scale(0.96);
  }
  .wa-msg.user {
    align-self: flex-start; background: #202c33; color: #f1f5f9;
    border-bottom-left-radius: 6px;
  }
  .wa-msg.bot {
    align-self: flex-end; background: #005c4b; color: #ffffff;
    border-bottom-right-radius: 6px; border: 1.5px solid rgba(52,211,153,0.45);
  }
  .wa-typing {
    align-self: flex-end; background: #0b3b32; color: #6ee7b7;
    padding: 14px 24px; border-radius: 22px; font-size: 24px; font-weight: 700;
    display: none;
  }
  .wa-confirm-pill {
    margin-top: 6px; align-self: center;
    background: linear-gradient(90deg, var(--accent), var(--accent2));
    color: #06101a; padding: 15px 30px; border-radius: 16px;
    font-size: 25px; font-weight: 900; letter-spacing: 0.5px;
    opacity: 0; transform: scale(0.88);
    box-shadow: 0 12px 36px var(--accent-glow);
  }

  /* TEMPLATE 2: PROMPT TERMINAL */
  .term-box {
    width: 940px; height: 830px; border-radius: 36px;
    background: #0d1322; border: 3px solid rgba(148,163,184,0.28);
    box-shadow: 0 30px 90px rgba(0,0,0,0.72), 0 0 55px var(--accent-glow);
    overflow: hidden; display: flex; flex-direction: column;
  }
  .term-bar {
    background: #161f33; padding: 22px 30px; display: flex; align-items: center; gap: 14px;
    border-bottom: 1px solid rgba(255,255,255,0.08);
  }
  .dot { width: 20px; height: 20px; border-radius: 50%; }
  .dot.r { background: #ef4444; } .dot.y { background: #f59e0b; } .dot.g { background: #10b981; }
  .term-title { margin-left: 14px; font-size: 24px; font-weight: 800; color: var(--accent); letter-spacing: 0.8px; }
  .term-content { flex: 1; padding: 30px; display: flex; flex-direction: column; gap: 22px; }
  .term-code {
    background: rgba(2,6,23,0.85); border: 2px solid rgba(56,189,248,0.35);
    border-radius: 22px; padding: 26px; font-size: 30px; line-height: 1.38;
    color: #e2e8f0; min-height: 325px; font-weight: 600;
  }
  .cursor { display: inline-block; width: 14px; height: 32px; background: var(--accent); vertical-align: -4px; margin-left: 4px; }
  .term-out {
    background: rgba(16,185,129,0.12); border: 2.5px solid var(--accent2);
    border-radius: 22px; padding: 24px 28px; opacity: 0; transform: translateY(20px);
  }
  .term-out-hdr { font-size: 23px; font-weight: 900; color: var(--accent2); letter-spacing: 1.2px; margin-bottom: 10px; }
  .term-out-txt { font-size: 29px; line-height: 1.34; color: #ffffff; font-weight: 700; }

  /* TEMPLATE 3: INVOICE LASER SCANNER */
  .scan-box {
    width: 950px; height: 830px; border-radius: 36px;
    background: #0d1322; border: 3px solid rgba(148,163,184,0.28);
    box-shadow: 0 30px 90px rgba(0,0,0,0.72), 0 0 55px var(--accent-glow);
    padding: 32px; display: flex; flex-direction: column; gap: 20px; position: relative; overflow: hidden;
  }
  .scan-kpi {
    background: rgba(16,185,129,0.12); border: 2.5px solid var(--accent);
    border-radius: 22px; padding: 22px 30px; display: flex; justify-content: space-between; align-items: center;
  }
  .scan-kpi-lbl { font-size: 23px; font-weight: 800; color: #94a3b8; letter-spacing: 1.2px; }
  .scan-kpi-val { font-size: 56px; font-weight: 900; color: var(--accent); }
  .scan-rows { display: flex; flex-direction: column; gap: 15px; position: relative; flex: 1; justify-content: center; }
  .scan-row {
    display: flex; align-items: center; justify-content: space-between;
    padding: 20px 24px; border-radius: 18px;
    background: rgba(30,41,59,0.72); border: 2px solid rgba(148,163,184,0.18);
    font-size: 26px; font-weight: 700;
  }
  .scan-row.alert-hit {
    background: rgba(244,63,94,0.2); border-color: #f43f5e;
    box-shadow: 0 0 28px rgba(244,63,94,0.35);
  }
  .scan-row.ok-hit {
    background: rgba(16,185,129,0.14); border-color: #10b981;
  }
  .row-code { color: #94a3b8; width: 160px; font-size: 22px; }
  .row-vendor { flex: 1; color: #fff; }
  .row-amt { color: #cbd5e1; margin-right: 16px; font-weight: 800; }
  .row-tag {
    padding: 8px 16px; border-radius: 999px; font-size: 20px; font-weight: 900;
    background: rgba(148,163,184,0.2); color: #94a3b8; min-width: 170px; text-align: center;
  }
  .row-tag.red { background: #f43f5e; color: #fff; }
  .row-tag.green { background: #10b981; color: #05111a; }
  .laser-beam {
    position: absolute; left: 0; right: 0; height: 8px; top: 0px;
    background: linear-gradient(90deg, transparent, #38bdf8, #10b981, #38bdf8, transparent);
    box-shadow: 0 0 36px 10px rgba(56,189,248,0.65);
    z-index: 30;
  }

  /* TEMPLATE 4: SPLIT BEFORE / AFTER */
  .split-wrap {
    width: 950px; height: 830px; display: flex; flex-direction: column; gap: 22px;
  }
  .split-card {
    flex: 1; border-radius: 32px; padding: 30px 36px;
    display: flex; flex-direction: column; justify-content: space-between;
    opacity: 0; transform: translateX(-30px);
  }
  .split-card.before {
    background: linear-gradient(135deg, rgba(127,29,29,0.45), rgba(15,23,42,0.92));
    border: 3px solid #f43f5e; box-shadow: 0 20px 60px rgba(244,63,94,0.22);
  }
  .split-card.after {
    background: linear-gradient(135deg, rgba(6,78,59,0.52), rgba(15,23,42,0.94));
    border: 3px solid #10b981; box-shadow: 0 20px 60px rgba(16,185,129,0.26);
    transform: translateX(30px);
  }
  .split-badge { font-size: 28px; font-weight: 900; letter-spacing: 1px; }
  .split-card.before .split-badge { color: #fda4af; }
  .split-card.after .split-badge { color: #6ee7b7; }
  .split-list { list-style: none; display: flex; flex-direction: column; gap: 12px; }
  .split-list li { font-size: 30px; font-weight: 700; color: #f8fafc; }
  .split-stat {
    align-self: flex-start; padding: 12px 26px; border-radius: 16px;
    font-size: 30px; font-weight: 900;
  }
  .split-card.before .split-stat { background: #f43f5e; color: #fff; }
  .split-card.after .split-stat { background: #10b981; color: #05111a; }

  /* TEMPLATE 5: ROI SHOCK COUNTER */
  .roi-box {
    width: 950px; height: 830px; border-radius: 36px;
    background: #0d1322; border: 3px solid rgba(148,163,184,0.28);
    box-shadow: 0 30px 90px rgba(0,0,0,0.72), 0 0 60px var(--accent-glow);
    padding: 40px 44px; display: flex; flex-direction: column; justify-content: space-between;
  }
  .roi-hero { text-align: center; }
  .roi-big {
    font-size: 160px; font-weight: 900; line-height: 1;
    background: linear-gradient(90deg, var(--accent), var(--accent2));
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  }
  .roi-sub { font-size: 28px; font-weight: 800; color: #cbd5e1; letter-spacing: 1.5px; margin-top: 10px; }
  .roi-bars { display: flex; flex-direction: column; gap: 24px; margin: 16px 0; }
  .roi-bar-item { display: flex; flex-direction: column; gap: 10px; }
  .roi-bar-top { display: flex; justify-content: space-between; font-size: 28px; font-weight: 800; }
  .roi-track { height: 32px; background: rgba(255,255,255,0.08); border-radius: 999px; overflow: hidden; }
  .roi-fill { height: 100%; width: 0%; border-radius: 999px; }
  .roi-pill {
    text-align: center; padding: 18px 26px; border-radius: 18px;
    background: rgba(56,189,248,0.14); border: 2px solid var(--accent);
    font-size: 27px; font-weight: 800; color: #f8fafc;
  }

  /* KINETIC CAPTIONS ZONE */
  .caption-zone {
    position: absolute; bottom: 390px; left: 54px; right: 54px; height: 220px;
    display: flex; align-items: center; justify-content: center; text-align: center; z-index: 30;
  }
  .caption-box {
    background: rgba(7, 11, 20, 0.90);
    border: 2px solid rgba(255,255,255,0.16);
    border-radius: 26px; padding: 22px 34px;
    font-size: 48px; font-weight: 900; line-height: 1.24; color: #ffffff;
    box-shadow: 0 18px 48px rgba(0,0,0,0.75);
    max-width: 960px;
  }
  .caption-box .hi {
    color: #06101a; background: var(--accent);
    padding: 2px 14px; border-radius: 12px; display: inline-block;
  }

  /* VIRAL CTA FOOTER */
  .cta-footer {
    position: absolute; bottom: 130px; left: 56px; right: 56px;
    display: flex; flex-direction: column; align-items: center; gap: 18px; z-index: 25;
  }
  .cta-banner {
    width: 100%; text-align: center; padding: 24px 30px; border-radius: 24px;
    background: linear-gradient(90deg, var(--accent), var(--accent2));
    color: #06101a; font-size: 34px; font-weight: 900;
    box-shadow: 0 14px 44px var(--accent-glow);
  }
  .brand-line {
    font-size: 22px; font-weight: 800; color: #94a3b8; letter-spacing: 0.5px; white-space: nowrap;
  }
  .brand-line span { color: var(--accent); }
</style>
</head>
<body>
  <div class="bg-grid"></div>
  <div class="top-progress"><div class="top-progress-fill" id="prog"></div></div>

  <div class="header">
    <div class="badge"><div class="live-dot"></div><span id="badgeTxt"></span></div>
    <div class="hook-title" id="hookTitle"></div>
  </div>

  <div class="stage" id="stage"></div>

  <div class="caption-zone">
    <div class="caption-box" id="capBox"></div>
  </div>

  <div class="cta-footer">
    <div class="cta-banner" id="ctaBanner"></div>
    <div class="brand-line"><span>VEKTOR IA</span> (VORTEX IA) · @vortexiauy4 · vektor-agents.cloud.run/recursos</div>
  </div>

<script>
const SPEC = __SPEC_JSON__;
const WORDS = __WORDS_JSON__;
const TOTAL_DUR = __TOTAL_DUR__;

function hexToRgba(hex, a) {
  const n = parseInt(hex.replace('#',''), 16);
  return `rgba(${(n>>16)&255},${(n>>8)&255},${n&255},${a})`;
}
document.documentElement.style.setProperty('--accent', SPEC.accent);
document.documentElement.style.setProperty('--accent2', SPEC.accent2);
document.documentElement.style.setProperty('--accent-glow', hexToRgba(SPEC.accent, 0.28));
document.documentElement.style.setProperty('--accent2-glow', hexToRgba(SPEC.accent2, 0.24));

document.getElementById('badgeTxt').textContent = SPEC.badge;
document.getElementById('hookTitle').textContent = SPEC.hook_title;
document.getElementById('ctaBanner').textContent = '💬 ' + SPEC.cta_line;

const stage = document.getElementById('stage');

// Build template DOM once
if (SPEC.template === 'whatsapp_live') {
  const p = SPEC.payload;
  let msgsHtml = '';
  p.messages.forEach((m, idx) => {
    if (m.from === 'typing') {
      msgsHtml += `<div class="wa-typing" id="wa_m_${idx}">Vektor IA está escribiendo...</div>`;
    } else {
      msgsHtml += `<div class="wa-msg ${m.from}" id="wa_m_${idx}">${m.text}</div>`;
      if (m.pill) msgsHtml += `<div class="wa-confirm-pill" id="wa_pill_${idx}">${m.pill}</div>`;
    }
  });
  stage.innerHTML = `
    <div class="phone-frame">
      <div class="wa-top">
        <div class="wa-avatar">V</div>
        <div>
          <div class="wa-name">${p.contact}</div>
          <div class="wa-status">● En línea · Respuesta IA 24/7</div>
        </div>
        <div class="wa-time-chip">${p.time}</div>
      </div>
      <div class="wa-body">${msgsHtml}</div>
    </div>`;
} else if (SPEC.template === 'prompt_terminal') {
  const p = SPEC.payload;
  stage.innerHTML = `
    <div class="term-box">
      <div class="term-bar">
        <div class="dot r"></div><div class="dot y"></div><div class="dot g"></div>
        <div class="term-title">${p.prompt_header}</div>
      </div>
      <div class="term-content">
        <div class="term-code"><span id="termTyped"></span><span class="cursor" id="termCur"></span></div>
        <div class="term-out" id="termOut">
          <div class="term-out-hdr">⚡ ${p.output_title}</div>
          <div class="term-out-txt">${p.output_text}</div>
        </div>
      </div>
    </div>`;
} else if (SPEC.template === 'invoice_scanner') {
  const p = SPEC.payload;
  let rowsHtml = p.rows.map((r, i) => `
    <div class="scan-row" id="srow_${i}">
      <div class="row-code">${r.code}</div>
      <div class="row-vendor">${r.vendor}</div>
      <div class="row-amt">${r.amount}</div>
      <div class="row-tag" id="stag_${i}">PENDIENTE</div>
    </div>`).join('');
  stage.innerHTML = `
    <div class="scan-box">
      <div class="scan-kpi">
        <div class="scan-kpi-lbl">${p.counter_label}</div>
        <div class="scan-kpi-val" id="scanVal">${p.counter_prefix || 'USD '}0${p.counter_suffix || ''}</div>
      </div>
      <div class="scan-rows" id="scanRows">
        <div class="laser-beam" id="laser"></div>
        ${rowsHtml}
      </div>
    </div>`;
} else if (SPEC.template === 'split_before_after') {
  const p = SPEC.payload;
  stage.innerHTML = `
    <div class="split-wrap">
      <div class="split-card before" id="scBefore">
        <div class="split-badge">${p.before_badge}</div>
        <ul class="split-list">${p.before_items.map(x => `<li>• ${x}</li>`).join('')}</ul>
        <div class="split-stat">${p.before_stat}</div>
      </div>
      <div class="split-card after" id="scAfter">
        <div class="split-badge">${p.after_badge}</div>
        <ul class="split-list">${p.after_items.map(x => `<li>• ${x}</li>`).join('')}</ul>
        <div class="split-stat">${p.after_stat}</div>
      </div>
    </div>`;
} else if (SPEC.template === 'roi_counter') {
  const p = SPEC.payload;
  const barsHtml = p.bars.map((b, i) => `
    <div class="roi-bar-item">
      <div class="roi-bar-top"><span>${b.label}</span><span style="color:${b.color}">${b.val}</span></div>
      <div class="roi-track"><div class="roi-fill" id="rbar_${i}" style="background:${b.color}"></div></div>
    </div>`).join('');
  stage.innerHTML = `
    <div class="roi-box">
      <div class="roi-hero">
        <div class="roi-big" id="roiBig">${p.big_num}</div>
        <div class="roi-sub">${p.big_label}</div>
      </div>
      <div class="roi-bars">${barsHtml}</div>
      <div class="roi-pill">🚀 ${p.footer_pill}</div>
    </div>`;
}

// Chunk words into groups of 5 for kinetic captions
const CHUNKS = [];
for (let i = 0; i < WORDS.length; i += 5) {
  const slice = WORDS.slice(i, i + 5);
  CHUNKS.push({
    start: slice[0].s,
    end: slice[slice.length - 1].e,
    words: slice
  });
}

function clamp01(x) { return Math.max(0, Math.min(1, x)); }

window.__setTime = function(t) {
  const p = clamp01(t / TOTAL_DUR);
  document.getElementById('prog').style.width = (p * 100).toFixed(2) + '%';

  // Kinetic CTA pulse in last 22%
  const cta = document.getElementById('ctaBanner');
  if (p > 0.76) {
    const pulse = 1 + 0.03 * Math.sin((t * 9));
    cta.style.transform = `scale(${pulse.toFixed(4)})`;
  } else {
    cta.style.transform = 'scale(1)';
  }

  // Update kinetic caption
  const capBox = document.getElementById('capBox');
  let activeChunk = CHUNKS.find(c => t >= c.start && t <= c.end + 0.15);
  if (!activeChunk && CHUNKS.length) {
    activeChunk = t < CHUNKS[0].start ? CHUNKS[0] : CHUNKS[CHUNKS.length - 1];
  }
  if (activeChunk) {
    capBox.innerHTML = activeChunk.words.map(w => {
      const isNow = t >= w.s && t <= w.e + 0.08;
      return isNow ? `<span class="hi">${w.w}</span>` : w.w;
    }).join(' ');
  }

  // Update template-specific animations
  if (SPEC.template === 'whatsapp_live') {
    SPEC.payload.messages.forEach((m, idx) => {
      const el = document.getElementById(`wa_m_${idx}`);
      if (!el) return;
      if (m.from === 'typing') {
        el.style.display = (p >= m.at && p < m.until) ? 'block' : 'none';
        const dots = '.'.repeat(1 + (Math.floor(t * 5) % 3));
        el.textContent = 'Vektor IA está escribiendo' + dots;
      } else {
        const local = clamp01((p - m.at) / 0.06);
        el.style.opacity = local.toFixed(3);
        el.style.transform = `translateY(${((1 - local) * 26).toFixed(1)}px) scale(${(0.95 + 0.05 * local).toFixed(3)})`;
        if (m.pill) {
          const pel = document.getElementById(`wa_pill_${idx}`);
          const pl = clamp01((p - (m.at + 0.08)) / 0.07);
          pel.style.opacity = pl.toFixed(3);
          pel.style.transform = `scale(${(0.86 + 0.14 * pl).toFixed(3)})`;
        }
      }
    });
  } else if (SPEC.template === 'prompt_terminal') {
    const txt = SPEC.payload.prompt_text;
    const typeP = clamp01((p - 0.04) / 0.48);
    const nChars = Math.floor(txt.length * typeP);
    document.getElementById('termTyped').textContent = txt.slice(0, nChars);
    document.getElementById('termCur').style.opacity = (Math.floor(t * 4) % 2 === 0) ? '1' : '0.15';
    const outEl = document.getElementById('termOut');
    const outP = clamp01((p - 0.54) / 0.10);
    outEl.style.opacity = outP.toFixed(3);
    outEl.style.transform = `translateY(${((1 - outP) * 24).toFixed(1)}px)`;
  } else if (SPEC.template === 'invoice_scanner') {
    const scanP = clamp01((p - 0.08) / 0.62);
    const rowsH = 620;
    const laserY = scanP * rowsH;
    document.getElementById('laser').style.top = laserY.toFixed(1) + 'px';
    document.getElementById('laser').style.opacity = (p > 0.06 && p < 0.78) ? '1' : '0.15';
    const rows = SPEC.payload.rows;
    let hits = 0;
    rows.forEach((r, i) => {
      const thresh = (i + 0.5) / rows.length;
      const rowEl = document.getElementById(`srow_${i}`);
      const tagEl = document.getElementById(`stag_${i}`);
      if (scanP >= thresh) {
        if (r.status === 'ALERT') {
          rowEl.className = 'scan-row alert-hit';
          tagEl.className = 'row-tag red';
          tagEl.textContent = '⚠ ' + r.tag;
          hits++;
        } else {
          rowEl.className = 'scan-row ok-hit';
          tagEl.className = 'row-tag green';
          tagEl.textContent = '✓ OK';
        }
      } else {
        rowEl.className = 'scan-row';
        tagEl.className = 'row-tag';
        tagEl.textContent = 'ANALIZANDO...';
      }
    });
    const totalAlerts = rows.filter(r => r.status === 'ALERT').length;
    const curVal = Math.round(SPEC.payload.counter_target * clamp01(hits / Math.max(1, totalAlerts)));
    const pref = SPEC.payload.counter_prefix || 'USD ';
    const suff = SPEC.payload.counter_suffix || '';
    document.getElementById('scanVal').textContent = pref + curVal.toLocaleString('es-UY') + suff;
  } else if (SPEC.template === 'split_before_after') {
    const bP = clamp01((p - 0.04) / 0.12);
    const aP = clamp01((p - 0.36) / 0.14);
    const bEl = document.getElementById('scBefore');
    const aEl = document.getElementById('scAfter');
    bEl.style.opacity = bP.toFixed(3);
    bEl.style.transform = `translateX(${((1 - bP) * -40).toFixed(1)}px)`;
    aEl.style.opacity = aP.toFixed(3);
    aEl.style.transform = `translateX(${((1 - aP) * 40).toFixed(1)}px)`;
  } else if (SPEC.template === 'roi_counter') {
    const bigEl = document.getElementById('roiBig');
    const scale = 0.85 + 0.15 * clamp01(p / 0.12) + 0.025 * Math.sin(t * 5);
    bigEl.style.transform = `scale(${scale.toFixed(4)})`;
    SPEC.payload.bars.forEach((b, i) => {
      const bp = clamp01((p - (0.16 + i * 0.14)) / 0.18);
      document.getElementById(`rbar_${i}`).style.width = (b.pct * bp).toFixed(2) + '%';
    });
  }
};
</script>
</body>
</html>
"""


async def synthesize_voice(text_segments, voice, out_mp3):
    full_text = " ".join(text_segments)
    comm = edge_tts.Communicate(full_text, voice, rate="+9%", boundary="WordBoundary")
    words = []
    with open(out_mp3, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                s = chunk["offset"] / 1e7
                e = (chunk["offset"] + chunk["duration"]) / 1e7
                words.append({"s": round(s, 3), "e": round(e, 3), "w": chunk["text"]})

    dur = float(
        subprocess.check_output([
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", str(out_mp3)
        ]).decode().strip()
    )
    # Fallback proportional word timing if edge-tts didn't emit WordBoundary
    if not words:
        tokens = full_text.split()
        total_chars = sum(len(t) + 1 for t in tokens)
        cursor = 0.15
        usable = max(1.0, dur - 0.3)
        for tok in tokens:
            w_dur = usable * ((len(tok) + 1) / total_chars)
            words.append({"s": round(cursor, 3), "e": round(cursor + w_dur, 3), "w": tok})
            cursor += w_dur
    return dur, words


def render_one_reel(spec, browser, voice_mp3, voice_dur, words):
    rid = spec["id"]
    silent_mp4 = SCRATCH / f"{rid}_video.mp4"
    final_mp4 = PUB_DIR / spec["filename"]
    html_path = SCRATCH / f"{rid}.html"

    total_dur = round(voice_dur + 1.1, 2)
    n_frames = int(math.ceil(total_dur * FPS))

    html_out = (
        HTML_TEMPLATE
        .replace("__SPEC_JSON__", json.dumps(spec, ensure_ascii=False))
        .replace("__WORDS_JSON__", json.dumps(words, ensure_ascii=False))
        .replace("__TOTAL_DUR__", str(total_dur))
    )
    html_path.write_text(html_out, encoding="utf-8")

    # Pipe JPEG screenshots directly into ffmpeg to build lossless-looking H.264 1080x1920
    ffmpeg_vid = subprocess.Popen(
        [
            "ffmpeg", "-y", "-v", "error",
            "-f", "image2pipe", "-framerate", str(FPS), "-vcodec", "mjpeg", "-i", "-",
            "-c:v", "libx264", "-preset", "medium", "-crf", "24",
            "-pix_fmt", "yuv420p", "-r", str(FPS),
            str(silent_mp4),
        ],
        stdin=subprocess.PIPE,
    )

    page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
    page.goto(f"file://{html_path}", wait_until="load")
    for idx in range(n_frames):
        t = idx / FPS
        page.evaluate(f"window.__setTime({t:.4f})")
        jpg_bytes = page.screenshot(type="jpeg", quality=86)
        ffmpeg_vid.stdin.write(jpg_bytes)
    ffmpeg_vid.stdin.close()
    ffmpeg_vid.wait()
    page.close()
    if ffmpeg_vid.returncode != 0:
        raise RuntimeError(f"ffmpeg video encode failed for {rid}")

    # Mix voiceover (normalized -14 LUFS) + B2B music ducked cleanly (-26 dB) with smooth fades
    track_id, offset = spec["music"]
    music_mp3 = MUSIC_DIR / f"{track_id}.mp3"
    fade_out_st = max(0.5, total_dur - 1.1)
    filter_complex = (
        f"[1:a]aresample=44100,aformat=channel_layouts=stereo,"
        f"loudnorm=I=-14:TP=-1.5:LRA=9,apad=pad_dur=1.5[v];"
        f"[2:a]aresample=44100,aformat=channel_layouts=stereo,"
        f"volume=0.16,afade=t=in:st=0:d=0.4,afade=t=out:st={fade_out_st:.2f}:d=1.1[m];"
        f"[v][m]amix=inputs=2:duration=first:dropout_transition=2:normalize=0,"
        f"alimiter=limit=0.92[aout]"
    )
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-i", str(silent_mp4),
            "-i", str(voice_mp3),
            "-ss", str(offset), "-t", f"{total_dur:.3f}", "-i", str(music_mp3),
            "-filter_complex", filter_complex,
            "-map", "0:v:0", "-map", "[aout]",
            "-c:v", "copy",
            "-c:a", "aac", "-b:a", "160k", "-ac", "2", "-ar", "44100",
            "-movflags", "+faststart",
            "-t", f"{total_dur:.3f}",
            str(final_mp4),
        ],
        check=True,
    )

    if DIST_DIR.is_dir():
        shutil.copy2(final_mp4, DIST_DIR / spec["filename"])

    # Measure loudness
    vout = subprocess.run(
        ["ffmpeg", "-i", str(final_mp4), "-af", "volumedetect", "-f", "null", "-"],
        capture_output=True, text=True,
    ).stderr
    m_mean = re.search(r"mean_volume:\s*([-\d.]+)\s*dB", vout)
    sz_kb = final_mp4.stat().st_size // 1024
    print(
        f"OK {spec['filename']} | {spec['template']} | {spec['voice']} | "
        f"dur={total_dur}s | words={len(words)} | {sz_kb}KB | mean={m_mean.group(1) if m_mean else '?'}dB",
        flush=True,
    )


async def synth_all(targets):
    out = {}
    for spec in targets:
        mp3 = SCRATCH / f"{spec['id']}_voice.mp3"
        dur, words = await synthesize_voice(spec["narration"], spec["voice"], mp3)
        out[spec["id"]] = (mp3, dur, words)
    return out


def main():
    only = set(sys.argv[1:])
    targets = [r for r in REELS_SPEC if not only or r["id"] in only]
    # Also write queue JSON for server/viralReelsQueue.json
    queue_out = [
        {
            "id": f"ig_{r['id']}",
            "title": r["title"],
            "filename": r["filename"],
            "caption": r["caption"],
            "keyword": r["keyword"],
            "template": r["template"],
        }
        for r in REELS_SPEC
    ]
    (ROOT / "server" / "viralReelsQueue.json").write_text(
        json.dumps(queue_out, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    voices_map = asyncio.run(synth_all(targets))

    with sync_playwright() as p:
        browser = p.chromium.launch()
        try:
            for spec in targets:
                mp3, dur, words = voices_map[spec["id"]]
                render_one_reel(spec, browser, mp3, dur, words)
        finally:
            browser.close()


if __name__ == "__main__":
    main()
