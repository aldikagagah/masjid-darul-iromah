package models

import "go.mongodb.org/mongo-driver/bson/primitive"

type PrayerTime struct {
	ID        primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	Date      string             `json:"date" bson:"date"`
	HijriDate string             `json:"hijriDate" bson:"hijriDate"`
	Subuh     string             `json:"subuh" bson:"subuh"`
	Terbit    string             `json:"terbit" bson:"terbit"`
	Dzuhur    string             `json:"dzuhur" bson:"dzuhur"`
	Ashar     string             `json:"ashar" bson:"ashar"`
	Maghrib   string             `json:"maghrib" bson:"maghrib"`
	Isya      string             `json:"isya" bson:"isya"`
}
