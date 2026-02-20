
package main

import (
	"encoding/json"
	"fmt"
	"github.com/hyperledger/fabric-contract-api-go/contractapi"
)

type TraceabilityContract struct {
	contractapi.Contract
}

type ChainData struct {
	ID         string   `json:"id"`
	DocType    string   `json:"docType"` // "lot" or "activity"
	RefID      string   `json:"refId"`   // External DB ID if needed
	Type       string   `json:"type"`    // e.g., "HARVEST"
	InputLots  []string `json:"inputLots"`
	OutputLots []string `json:"outputLots"`
	Timestamp  string   `json:"timestamp"`
	OrgID      string   `json:"orgId"`
	Status     string   `json:"status"`
}

func (s *TraceabilityContract) WriteData(ctx contractapi.TransactionContextInterface, id string, docType string, payload string) error {
	var data ChainData
	err := json.Unmarshal([]byte(payload), &data)
	if err != nil {
		return fmt.Errorf("failed to unmarshal payload: %v", err)
	}
	data.ID = id
	data.DocType = docType

	dataBytes, _ := json.Marshal(data)
	return ctx.GetStub().PutState(id, dataBytes)
}

func (s *TraceabilityContract) ReadSingle(ctx contractapi.TransactionContextInterface, id string) (*ChainData, error) {
	dataBytes, err := ctx.GetStub().GetState(id)
	if err != nil {
		return nil, fmt.Errorf("failed to read from world state: %v", err)
	}
	if dataBytes == nil {
		return nil, fmt.Errorf("the data %s does not exist", id)
	}

	var data ChainData
	err = json.Unmarshal(dataBytes, &data)
	if err != nil {
		return nil, err
	}

	return &data, nil
}

func (s *TraceabilityContract) ReadData(ctx contractapi.TransactionContextInterface) ([]*ChainData, error) {
	resultsIterator, err := ctx.GetStub().GetStateByRange("", "")
	if err != nil {
		return nil, err
	}
	defer resultsIterator.Close()

	var results []*ChainData
	for resultsIterator.HasNext() {
		queryResponse, err := resultsIterator.Next()
		if err != nil {
			return nil, err
		}

		var data ChainData
		err = json.Unmarshal(queryResponse.Value, &data)
		if err != nil {
			return nil, err
		}
		results = append(results, &data)
	}

	return results, nil
}

func (s *TraceabilityContract) UpdateData(ctx contractapi.TransactionContextInterface, id string, status string, outputLots []string) error {
	data, err := s.ReadSingle(ctx, id)
	if err != nil {
		return err
	}

	data.Status = status
	if len(outputLots) > 0 {
		data.OutputLots = outputLots
	}

	dataBytes, _ := json.Marshal(data)
	return ctx.GetStub().PutState(id, dataBytes)
}

func main() {
	chaincode, err := contractapi.NewChaincode(&TraceabilityContract{})
	if err != nil {
		fmt.Printf("Error creating traceability chaincode: %s", err)
		return
	}

	if err := chaincode.Start(); err != nil {
		fmt.Printf("Error starting traceability chaincode: %s", err)
	}
}
