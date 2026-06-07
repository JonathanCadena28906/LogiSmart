#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <WiFiClient.h>

// ========================================================
// CONFIGURACIÓN DE TU RED WI-FI
// ========================================================
const char* ssid = "iPhone de Jonathan";       
const char* password = "Beto28906";  

// ========================================================
// CONFIGURACIÓN DEL ENDPOINT DEL BACKEND
// ========================================================
const String serverURL = "http://172.20.10.2:3000/api/actualizar";

void setup() {
  Serial.begin(115200); 
  pinMode(2, OUTPUT); 
  digitalWrite(2, HIGH); 

  WiFi.begin(ssid, password);
  
  while (WiFi.status() != WL_CONNECTED) {
    digitalWrite(2, LOW);  
    delay(250);
    digitalWrite(2, HIGH); 
    delay(250);
  }

  // Conexión exitosa
  digitalWrite(2, LOW); 
}

void loop() {
  if (Serial.available() > 0) {
    String jsonRecibido = Serial.readStringUntil('\n');
    jsonRecibido.trim();

    // Verificación rápida: Solo procesar si parece un JSON válido
    if (jsonRecibido.startsWith("{") && jsonRecibido.endsWith("}")) {
      Serial.println("\n[ESP] Dato JSON recibido del ATmega: " + jsonRecibido);
      
      if (WiFi.status() == WL_CONNECTED) {
        WiFiClient client;
        HTTPClient http;

        http.begin(client, serverURL);
        http.addHeader("Content-Type", "application/json");

        Serial.println("[ESP] Enviando datos a: " + serverURL);

        // Enviar POST con el JSON recibido desde el ATmega
        int httpResponseCode = http.POST(jsonRecibido);

        if (httpResponseCode > 0) {
          Serial.println("[ESP] ¡Enviado con éxito! Código de respuesta: " + String(httpResponseCode));
        } else {
          Serial.println("[ESP] Error al enviar al servidor. Código: " + String(httpResponseCode));
        }
        
        http.end();
      } else {
        Serial.println("[ESP] Error: Sin conexión WiFi.");
      }
    }
  }
}
