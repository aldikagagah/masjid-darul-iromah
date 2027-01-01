package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

type Article struct {
	ID          primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	Title       string             `json:"title" bson:"title"`
	Slug        string             `json:"slug" bson:"slug"`
	Excerpt     string             `json:"excerpt" bson:"excerpt"`
	Content     string             `json:"content" bson:"content"`
	Author      string             `json:"author" bson:"author"`
	Category    string             `json:"category" bson:"category"`
	PublishedAt time.Time          `json:"publishedAt" bson:"publishedAt"`
	References  []Reference        `json:"references,omitempty" bson:"references,omitempty"`
}

type Reference struct {
	Title string `json:"title" bson:"title"`
	URL   string `json:"url" bson:"url"`
}

type Event struct {
	ID       primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	Title    string             `json:"title" bson:"title"`
	Date     time.Time          `json:"date" bson:"date"`
	TimeInfo string             `json:"timeInfo" bson:"timeInfo"`
	Location string             `json:"location" bson:"location"`
	Speaker  string             `json:"speaker" bson:"speaker"`
	Category string             `json:"category" bson:"category"`
}

type Announcement struct {
	ID       primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	Message  string             `json:"message" bson:"message"`
	LinkText string             `json:"linkText,omitempty" bson:"linkText,omitempty"`
	LinkURL  string             `json:"linkUrl,omitempty" bson:"linkUrl,omitempty"`
	Type     string             `json:"type" bson:"type"`
}

type MosqueProfile struct {
	ID           primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	Name         string             `json:"name" bson:"name"`
	Address      string             `json:"address" bson:"address"`
	Contact      Contact            `json:"contact" bson:"contact"`
	Vision       string             `json:"vision" bson:"vision"`
	ShortHistory string             `json:"shortHistory" bson:"shortHistory"`
}

type Contact struct {
	Phone     string `json:"phone" bson:"phone"`
	Email     string `json:"email" bson:"email"`
	Instagram string `json:"instagram" bson:"instagram"`
}
