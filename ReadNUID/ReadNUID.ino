#include <LiquidCrystal.h>

LiquidCrystal lcd(7, 6, 5, 4, 3, 2);

const int greenLED = 13;
const int redLED = 12;
const int buzzer = 8;

String input = "";

// Store truck states
// false = OUTSIDE
// true = INSIDE
bool truckInside[9] = {false};

void setup() {

  Serial.begin(9600);

  pinMode(greenLED, OUTPUT);
  pinMode(redLED, OUTPUT);
  pinMode(buzzer, OUTPUT);

  lcd.begin(16, 2);

  lcd.print("RFID SYSTEM");
  lcd.setCursor(0, 1);
  lcd.print("READY");

  delay(2000);

  lcd.clear();
  lcd.print("WAITING...");
}

void loop() {

  while (Serial.available() > 0) {

    char c = Serial.read();

    if (c == '\r' || c == '\n') {

      if (input.length() > 0) {

        processRFID(input);

        input = "";
      }

    } else {

      input += c;
    }
  }
}

void processRFID(String tag) {

  lcd.clear();

  // buzzer beep
  digitalWrite(buzzer, HIGH);
  delay(100);
  digitalWrite(buzzer, LOW);

  Serial.print("RFID Detected: ");
  Serial.println(tag);

  // Check format: TRUCK_101 → TRUCK_109
  if (tag.startsWith("TRUCK_")) {

    int truckNum = tag.substring(6).toInt();

    if (truckNum >= 101 && truckNum <= 109) {

      int index = truckNum - 101;

      digitalWrite(greenLED, HIGH);

      if (truckInside[index] == false) {

        // Truck entering
        truckInside[index] = true;

        lcd.print("TRUCK ENTER");
        lcd.setCursor(0, 1);
        lcd.print(tag);

        Serial.println("ENTRY APPROVED");

      } else {

        // Truck exiting
        truckInside[index] = false;

        lcd.print("TRUCK EXIT");
        lcd.setCursor(0, 1);
        lcd.print(tag);

        Serial.println("EXIT APPROVED");
      }

      delay(1000);

      digitalWrite(greenLED, LOW);

    } else {

      accessDenied(tag);
    }

  } else {

    accessDenied(tag);
  }

  lcd.clear();
  lcd.print("WAITING...");
}

void accessDenied(String tag) {

  digitalWrite(redLED, HIGH);

  lcd.print("ACCESS DENIED");
  lcd.setCursor(0, 1);
  lcd.print(tag);

  Serial.println("ACCESS DENIED");

  delay(1000);

  digitalWrite(redLED, LOW);
}