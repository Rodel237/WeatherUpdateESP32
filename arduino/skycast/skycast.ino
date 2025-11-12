
#include <WiFi.h>
#include <Firebase_ESP_Client.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_BME280.h>

// Provide the token generation process info.
#include "addons/TokenHelper.h"

// Provide the RTDB payload printing info and helper functions.
#include "addons/RTDBHelper.h"

// WiFi credentials
#define WIFI_SSID "Rodel"
#define WIFI_PASSWORD "rodel1010"

// Firebase project credentials
#define API_KEY "AIzaSyCfez4uaWranLXW88ui-S-kZ80cs456LDA"
#define DATABASE_URL "https://skycast-e3880-default-rtdb.asia-southeast1.firebasedatabase.app/"

// Declare Firebase and BME objects
FirebaseData fbdo;
FirebaseAuth auth;
FirebaseConfig config;
Adafruit_BME280 bme;

void connectToWiFi() {
  Serial.print("Connecting to WiFi");
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) {
    Serial.print(".");
    delay(500);
  }
  Serial.println("\n✅ WiFi connected!");
  Serial.print("IP: ");
  Serial.println(WiFi.localIP());
}

void setup() {
  Serial.begin(115200);
  connectToWiFi();

  // Configure Firebase
  config.api_key = API_KEY;
  config.database_url = DATABASE_URL;

  // Anonymous sign-in
  if (Firebase.signUp(&config, &auth, "", "")) {
    Serial.println("✅ Firebase sign up success");
  } else {
    Serial.printf("❌ Sign up failed: %s\n", config.signer.signupError.message.c_str());
  }

  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);

  // Initialize BME280 sensor
  if (!bme.begin(0x76)) {
    Serial.println("❌ Could not find a valid BME280 sensor, check wiring!");
    while (1);
  }
}

void loop() {
  float temperature = bme.readTemperature();
  float humidity = bme.readHumidity();
  float pressure = bme.readPressure() / 100.0F;

  if (isnan(temperature) || isnan(humidity)) {
    Serial.println("⚠️ Failed to read data from BME280 sensor");
    delay(2000);
    return;
  }

  Serial.print("Temperature: ");
  Serial.print(temperature);
  Serial.print("°C\tHumidity: ");
  Serial.print(humidity);
  Serial.print("%\tPressure: ");
  Serial.print(pressure);
  Serial.println(" hPa");

  if (Firebase.ready()) {
    if (Firebase.RTDB.setFloat(&fbdo, "/temp", temperature)) {
      Serial.println("✅ Temp sent");
    } else {
      Serial.println("❌ Failed to send temp");
      Serial.println(fbdo.errorReason());
    }

    if (Firebase.RTDB.setFloat(&fbdo, "/humid", humidity)) {
      Serial.println("✅ Humidity sent");
    } else {
      Serial.println("❌ Failed to send humidity");
      Serial.println(fbdo.errorReason());
    }

    if (Firebase.RTDB.setFloat(&fbdo, "/pressure", pressure)) {
      Serial.println("✅ Pressure sent");
    } else {
      Serial.println("❌ Failed to send pressure");
      Serial.println(fbdo.errorReason());
    }
  } else {
    Serial.println("⚠️ Firebase not ready");
  }

  delay(5000);
}
