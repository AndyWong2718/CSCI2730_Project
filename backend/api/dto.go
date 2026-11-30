package api

import "verifier-backend/eth"

type RecordRequest struct {
	DocHash     string `json:"docHash" binding:"required"`
	FileType    string `json:"fileType" binding:"required"`
	Description string `json:"description"`
}

type RecordCreatedResponse struct {
	TxHash string `json:"txHash"`
	Issuer string `json:"issuer"`
}

type RecordDTO struct {
	Timestamp   uint64 `json:"timestamp"`
	FileType    string `json:"fileType"`
	Description string `json:"description"`
}

type VerifyResponse struct {
	IsRecorded bool   `json:"isrecorded"`
	Record *RecordDTO `json:"record,omitempty"`
}

type IssuedRecordResponse struct {
	Issuer      string `json:"issuer"`
	Timestamp   uint64 `json:"timestamp"`
	FileType    string `json:"fileType"`
	Description string `json:"description"`
	TxHash      string `json:"txHash"`
}

type RecordListResponse struct {
	Records []IssuedRecordResponse `json:"records"`
}

type ErrorResponse struct {
	Code  string `json:"code"`
	Error string `json:"error"`
}

func toVerifyResponse(res eth.VerifyResult) VerifyResponse {
	if !res.IsRecorded {
		return VerifyResponse{IsRecorded: false}
	}
	return VerifyResponse{
		IsRecorded: true,
		Record: &RecordDTO{
			Timestamp:   res.Record.Timestamp,
			FileType:    res.Record.FileType,
			Description: res.Record.Description,
		},
	}
}

func toIssuedRecordResponses(items []eth.IssuedRecord) []IssuedRecordResponse {
	out := make([]IssuedRecordResponse, 0, len(items))
	for _, item := range items {
		out = append(out, IssuedRecordResponse{
			Issuer:      item.Issuer.Hex(),
			Timestamp:   item.Record.Timestamp,
			FileType:    item.Record.FileType,
			Description: item.Record.Description,
			TxHash:      item.TxHash.Hex(),
		})
	}
	return out
}