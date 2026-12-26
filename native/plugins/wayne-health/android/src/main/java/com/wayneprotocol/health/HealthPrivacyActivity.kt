package com.wayneprotocol.health

import android.app.Activity
import android.os.Bundle
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Button

class HealthPrivacyActivity : Activity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val layout = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            val space = (24 * resources.displayMetrics.density).toInt()
            setPadding(space, space, space, space)
        }
        layout.addView(TextView(this).apply {
            textSize = 23f
            text = "Wayne Protocol · Datos de salud"
        })
        layout.addView(TextView(this).apply {
            textSize = 16f
            text = "\nWalk Protocol consulta únicamente el total diario de pasos de los últimos siete días mediante Health Connect, con tu autorización. No escribe datos de salud ni solicita frecuencia cardíaca, ubicación o acceso en segundo plano. Los registros importados se guardan en la app en este dispositivo y pueden formar parte de las copias de seguridad que exportes manualmente. Wayne Protocol no envía estos pasos a un servidor.\n\nPuedes desvincular el servicio y borrar los datos importados desde Entrenamiento → Walk Protocol. Revoca el permiso de lectura desde Health Connect cuando quieras.\n"
        })
        layout.addView(Button(this).apply { text = "Cerrar"; setOnClickListener { finish() } })
        setContentView(ScrollView(this).apply { addView(layout) })
    }
}
