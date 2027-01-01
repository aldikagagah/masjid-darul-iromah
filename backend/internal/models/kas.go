package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

type KasSummary struct {
	ID             primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	TotalBalance   int64              `json:"totalBalance" bson:"totalBalance"`
	MonthlyIncome  int64              `json:"monthlyIncome" bson:"monthlyIncome"`
	MonthlyExpense int64              `json:"monthlyExpense" bson:"monthlyExpense"`
	LastUpdated    time.Time          `json:"lastUpdated" bson:"lastUpdated"`
}

type Transaction struct {
	ID          primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	Description string             `json:"description" bson:"description"`
	Type        string             `json:"type" bson:"type"`
	Amount      int64              `json:"amount" bson:"amount"`
	Date        time.Time          `json:"date" bson:"date"`
}

type PlannedProject struct {
	ID                  primitive.ObjectID `json:"id" bson:"_id,omitempty"`
	Title               string             `json:"title" bson:"title"`
	Description         string             `json:"description" bson:"description"`
	BudgetEstimated     int64              `json:"budgetEstimated" bson:"budgetEstimated"`
	BudgetCollected     int64              `json:"budgetCollected" bson:"budgetCollected"`
	Status              string             `json:"status" bson:"status"`
	EstimatedCompletion *time.Time         `json:"estimatedCompletion,omitempty" bson:"estimatedCompletion,omitempty"`
}
