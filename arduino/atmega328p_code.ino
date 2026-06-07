#include <SPI.h>
#include <MFRC522.h>
#include <Servo.h>

// Definición de Pines
#define PIN_TRIG      2
#define PIN_ECHO      3
#define PIN_COLOR_S2  4
#define PIN_COLOR_S3  5
#define PIN_COLOR_OUT 6
#define PIN_RELE      7  
#define PIN_SERVO1    8
#define PIN_RST_RFID  9
#define PIN_SDA_RFID  10
#define PIN_SERVO2    A0

// --- CONFIGURACIÓN DE LÓGICA DEL RELÉ ---
const int RELE_ACTIVA_MOTOR = LOW;  // Enciende el relé (Cierra el circuito en NO)
const int RELE_FRENA_MOTOR  = HIGH; // Apaga el relé (Abre el circuito en NO)

// Configuraciones del Sistema
const int DISTANCIA_UMBRAL = 3;       
const unsigned long TIMEOUT_MS = 15000; 

// Instancias de periféricos
MFRC522 rfid(PIN_SDA_RFID, PIN_RST_RFID);
Servo servoA;
Servo servoB;

// Máquina de Estados
enum EstadoSistema { BANDA_CORRIENDO, ESPERANDO_LECTURAS, ACTIVAR_CLASIFICADOR };
EstadoSistema estadoActual = BANDA_CORRIENDO;

unsigned long tiempoInicioEspera = 0;
bool rfidDetectado = false;
bool colorDetectado = false;
int colorRegistrado = 0; 
String rfidUID = "";

void setup() {
  Serial.begin(115200); 
  SPI.begin();
  rfid.PCD_Init();

  pinMode(PIN_TRIG, OUTPUT);
  pinMode(PIN_ECHO, INPUT);
  
  pinMode(PIN_RELE, OUTPUT); 
  
  pinMode(PIN_COLOR_S2, OUTPUT);
  pinMode(PIN_COLOR_S3, OUTPUT);
  pinMode(PIN_COLOR_OUT, INPUT);

  servoA.attach(PIN_SERVO1);
  servoB.attach(PIN_SERVO2);
  servoA.write(180);
  servoB.write(180);

  // Arrancamos la banda
  digitalWrite(PIN_RELE, RELE_ACTIVA_MOTOR); 
}

void loop() {
  switch (estadoActual) {
    
    case BANDA_CORRIENDO:
      digitalWrite(PIN_RELE, RELE_ACTIVA_MOTOR); 
      
      if (leerDistancia() <= DISTANCIA_UMBRAL) {
        // Detener la banda
        digitalWrite(PIN_RELE, RELE_FRENA_MOTOR); 
        
        rfidDetectado = false;
        colorDetectado = false;
        colorRegistrado = 0;
        rfidUID = "";
        tiempoInicioEspera = millis(); 
        estadoActual = ESPERANDO_LECTURAS;
      }
      break;

    case ESPERANDO_LECTURAS:
      if (millis() - tiempoInicioEspera >= TIMEOUT_MS) {
        estadoActual = BANDA_CORRIENDO; 
        delay(500); 
        break;
      }

      if (!rfidDetectado) {
        if (rfid.PICC_IsNewCardPresent() && rfid.PICC_ReadCardSerial()) {
          rfidUID = "";
          for (byte i = 0; i < rfid.uid.size; i++) {
            if (rfid.uid.uidByte[i] < 0x10) rfidUID += "0";
            rfidUID += String(rfid.uid.uidByte[i], HEX);
          }
          rfidUID.toUpperCase();
          rfidDetectado = true;
          rfid.PICC_HaltA(); 
        }
      }

      if (!colorDetectado) {
        int color = obtenerColor();
        if (color != 0) { 
          colorRegistrado = color;
          colorDetectado = true;
        }
      }

      if (rfidDetectado && colorDetectado) {
        estadoActual = ACTIVAR_CLASIFICADOR;
      }
      break;

    case ACTIVAR_CLASIFICADOR:
      // Imprimir el JSON hacia el ESP8266 a través de la comunicación Serial
      Serial.print("{\"rfid\":\"");
      Serial.print(rfidUID);
      Serial.print("\",\"color\":");
      Serial.print(colorRegistrado);
      Serial.println("}");

      if (colorRegistrado == 1) {
        servoA.write(90); delay(2000); servoA.write(180);
      } else if (colorRegistrado == 2) {
        servoB.write(90); delay(2000); servoB.write(180);
      }

      estadoActual = BANDA_CORRIENDO; 
      delay(500);
      break;
  }
}

// --- Funciones de Lectura de Sensores ---

long leerDistancia() {
  digitalWrite(PIN_TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(PIN_TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(PIN_TRIG, LOW);
  
  long duracion = pulseIn(PIN_ECHO, HIGH, 30000); 
  if (duracion == 0) return 999; 
  return (duracion / 2) / 29.1;
}

int obtenerColor() {
  digitalWrite(PIN_COLOR_S2, LOW);
  digitalWrite(PIN_COLOR_S3, LOW);
  int frecuenciaRojo = pulseIn(PIN_COLOR_OUT, LOW, 20000);

  digitalWrite(PIN_COLOR_S2, LOW);
  digitalWrite(PIN_COLOR_S3, HIGH);
  int frecuenciaAzul = pulseIn(PIN_COLOR_OUT, LOW, 20000);

  if (frecuenciaAzul < frecuenciaRojo && frecuenciaAzul < 105) {
    return 2; 
  }
  else if (frecuenciaRojo < frecuenciaAzul && frecuenciaRojo < 45) {
    return 1; 
  }
  return 0; 
}
