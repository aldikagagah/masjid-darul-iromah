package models

import "go.mongodb.org/mongo-driver/bson/primitive"

type GalleryImage struct {
	ID      primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	URL     string             `json:"url" bson:"url"`
	Alt     string             `json:"alt" bson:"alt"`
	Caption string             `json:"caption,omitempty" bson:"caption,omitempty"`
}
