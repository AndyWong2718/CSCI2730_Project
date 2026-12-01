// Code generated - DO NOT EDIT.
// This file is a generated binding and any manual changes will be lost.

package contract

import (
	"context"
	"errors"
	"math/big"
	"strings"
	"time"

	ethereum "github.com/ethereum/go-ethereum"
	"github.com/ethereum/go-ethereum/accounts/abi"
	"github.com/ethereum/go-ethereum/accounts/abi/bind"
	"github.com/ethereum/go-ethereum/common"
	"github.com/ethereum/go-ethereum/core/types"
	"github.com/ethereum/go-ethereum/event"
)

// Reference imports to suppress errors if they are not otherwise used.
var (
	_ = errors.New
	_ = big.NewInt
	_ = strings.NewReader
	_ = ethereum.NotFound
	_ = bind.Bind
	_ = common.Big1
	_ = types.BloomLookup
	_ = event.NewSubscription
	_ = abi.ConvertType
	_ = time.Tick
	_ = context.Background
)

// Record is an auto generated low-level Go binding around an user-defined struct.
type Record struct {
	Timestamp   *big.Int
	FileType    string
	Description string
}

// VerifyResult is an auto generated low-level Go binding around an user-defined struct.
type VerifyResult struct {
	IsRecorded bool
	Record     Record
}

// VerifierMetaData contains all meta data concerning the Verifier contract.
var VerifierMetaData = &bind.MetaData{
	ABI: "[{\"inputs\":[{\"internalType\":\"DocHash\",\"name\":\"docHash\",\"type\":\"bytes32\"},{\"internalType\":\"address\",\"name\":\"issuer\",\"type\":\"address\"}],\"name\":\"AlreadyRecorded\",\"type\":\"error\"},{\"inputs\":[],\"name\":\"DescriptionTooLong\",\"type\":\"error\"},{\"inputs\":[],\"name\":\"EmptyDocHash\",\"type\":\"error\"},{\"inputs\":[],\"name\":\"FileTypeTooLong\",\"type\":\"error\"},{\"anonymous\":false,\"inputs\":[{\"indexed\":true,\"internalType\":\"DocHash\",\"name\":\"docHash\",\"type\":\"bytes32\"},{\"indexed\":true,\"internalType\":\"address\",\"name\":\"issuer\",\"type\":\"address\"},{\"indexed\":false,\"internalType\":\"Timestamp\",\"name\":\"timestamp\",\"type\":\"uint256\"},{\"indexed\":false,\"internalType\":\"string\",\"name\":\"fileType\",\"type\":\"string\"},{\"indexed\":false,\"internalType\":\"string\",\"name\":\"description\",\"type\":\"string\"}],\"name\":\"HashRecorded\",\"type\":\"event\"},{\"inputs\":[{\"internalType\":\"DocHash\",\"name\":\"docHash\",\"type\":\"bytes32\"},{\"internalType\":\"string\",\"name\":\"fileType\",\"type\":\"string\"},{\"internalType\":\"string\",\"name\":\"description\",\"type\":\"string\"}],\"name\":\"recordHash\",\"outputs\":[],\"stateMutability\":\"nonpayable\",\"type\":\"function\"},{\"inputs\":[{\"internalType\":\"DocHash\",\"name\":\"docHash\",\"type\":\"bytes32\"},{\"internalType\":\"address\",\"name\":\"issuer\",\"type\":\"address\"}],\"name\":\"verifyByIssuer\",\"outputs\":[{\"components\":[{\"internalType\":\"bool\",\"name\":\"isRecorded\",\"type\":\"bool\"},{\"components\":[{\"internalType\":\"Timestamp\",\"name\":\"timestamp\",\"type\":\"uint256\"},{\"internalType\":\"string\",\"name\":\"fileType\",\"type\":\"string\"},{\"internalType\":\"string\",\"name\":\"description\",\"type\":\"string\"}],\"internalType\":\"structRecord\",\"name\":\"record\",\"type\":\"tuple\"}],\"internalType\":\"structVerifyResult\",\"name\":\"\",\"type\":\"tuple\"}],\"stateMutability\":\"view\",\"type\":\"function\"}]",
	Bin: "0x6080604052348015600e575f5ffd5b50610d258061001c5f395ff3fe608060405234801561000f575f5ffd5b5060043610610034575f3560e01c8063511c91a914610038578063b69ac46614610068575b5f5ffd5b610052600480360381019061004d9190610675565b610084565b60405161005f919061080d565b60405180910390f35b610082600480360381019061007d919061088e565b610237565b005b61008c61059f565b5f5f5f8581526020019081526020015f205f8473ffffffffffffffffffffffffffffffffffffffff1673ffffffffffffffffffffffffffffffffffffffff1681526020019081526020015f20905060405180604001604052806100ee8361050d565b1515158152602001826040518060600160405290815f820154815260200160018201805461011b9061094c565b80601f01602080910402602001604051908101604052809291908181526020018280546101479061094c565b80156101925780601f1061016957610100808354040283529160200191610192565b820191905f5260205f20905b81548152906001019060200180831161017557829003601f168201915b505050505081526020016002820180546101ab9061094c565b80601f01602080910402602001604051908101604052809291908181526020018280546101d79061094c565b80156102225780601f106101f957610100808354040283529160200191610222565b820191905f5260205f20905b81548152906001019060200180831161020557829003601f168201915b50505050508152505081525091505092915050565b61024085610521565b15610277576040517f70d0ebb200000000000000000000000000000000000000000000000000000000815260040160405180910390fd5b6102ca5f5f8781526020019081526020015f205f3373ffffffffffffffffffffffffffffffffffffffff1673ffffffffffffffffffffffffffffffffffffffff1681526020019081526020015f2061050d565b61030d5784336040517f17c135860000000000000000000000000000000000000000000000000000000081526004016103049291906109ab565b60405180910390fd5b602084849050111561034b576040517f7cc98aa300000000000000000000000000000000000000000000000000000000815260040160405180910390fd5b60a0828290501115610389576040517fd7cfc59000000000000000000000000000000000000000000000000000000000815260040160405180910390fd5b5f610422610395610536565b86868080601f0160208091040260200160405190810160405280939291908181526020018383808284375f81840152601f19601f8201169050808301925050505050505085858080601f0160208091040260200160405190810160405280939291908181526020018383808284375f81840152601f19601f82011690508083019250505050505050610545565b9050805f5f8881526020019081526020015f205f3373ffffffffffffffffffffffffffffffffffffffff1673ffffffffffffffffffffffffffffffffffffffff1681526020019081526020015f205f820151815f0155602082015181600101908161048d9190610b86565b5060408201518160020190816104a39190610b86565b509050503373ffffffffffffffffffffffffffffffffffffffff16867f028008beba7d4b638e690c40d4c02ddde4f8bf39e85b9e794bf0d2eacffd2243835f0151846020015185604001516040516104fd93929190610cac565b60405180910390a3505050505050565b5f61051a825f0154610571565b9050919050565b5f5f5f1b61052e83610584565b149050919050565b5f6105404261058d565b905090565b61054d6105c0565b60405180606001604052808581526020018481526020018381525090509392505050565b5f5f61057c83610596565b149050919050565b5f819050919050565b5f819050919050565b5f819050919050565b60405180604001604052805f151581526020016105ba6105c0565b81525090565b60405180606001604052805f815260200160608152602001606081525090565b5f5ffd5b5f5ffd5b5f819050919050565b6105fa816105e8565b8114610604575f5ffd5b50565b5f81359050610615816105f1565b92915050565b5f73ffffffffffffffffffffffffffffffffffffffff82169050919050565b5f6106448261061b565b9050919050565b6106548161063a565b811461065e575f5ffd5b50565b5f8135905061066f8161064b565b92915050565b5f5f6040838503121561068b5761068a6105e0565b5b5f61069885828601610607565b92505060206106a985828601610661565b9150509250929050565b5f8115159050919050565b6106c7816106b3565b82525050565b5f819050919050565b5f819050919050565b5f6106f96106f46106ef846106cd565b6106d6565b6106cd565b9050919050565b610709816106df565b82525050565b5f81519050919050565b5f82825260208201905092915050565b8281835e5f83830152505050565b5f601f19601f8301169050919050565b5f6107518261070f565b61075b8185610719565b935061076b818560208601610729565b61077481610737565b840191505092915050565b5f606083015f8301516107945f860182610700565b50602083015184820360208601526107ac8282610747565b915050604083015184820360408601526107c68282610747565b9150508091505092915050565b5f604083015f8301516107e85f8601826106be565b5060208301518482036020860152610800828261077f565b9150508091505092915050565b5f6020820190508181035f83015261082581846107d3565b905092915050565b5f5ffd5b5f5ffd5b5f5ffd5b5f5f83601f84011261084e5761084d61082d565b5b8235905067ffffffffffffffff81111561086b5761086a610831565b5b60208301915083600182028301111561088757610886610835565b5b9250929050565b5f5f5f5f5f606086880312156108a7576108a66105e0565b5b5f6108b488828901610607565b955050602086013567ffffffffffffffff8111156108d5576108d46105e4565b5b6108e188828901610839565b9450945050604086013567ffffffffffffffff811115610904576109036105e4565b5b61091088828901610839565b92509250509295509295909350565b7f4e487b71000000000000000000000000000000000000000000000000000000005f52602260045260245ffd5b5f600282049050600182168061096357607f821691505b6020821081036109765761097561091f565b5b50919050565b5f610986826105e8565b9050919050565b6109968161097c565b82525050565b6109a58161063a565b82525050565b5f6040820190506109be5f83018561098d565b6109cb602083018461099c565b9392505050565b7f4e487b71000000000000000000000000000000000000000000000000000000005f52604160045260245ffd5b5f819050815f5260205f209050919050565b5f6020601f8301049050919050565b5f82821b905092915050565b5f60088302610a5b7fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff82610a20565b610a658683610a20565b95508019841693508086168417925050509392505050565b5f819050919050565b610a8f836106df565b610aa3610a9b82610a7d565b848454610a2c565b825550505050565b5f5f905090565b610aba610aab565b610ac5818484610a86565b505050565b5f5b82811015610aeb57610ae05f828401610ab2565b600181019050610acc565b505050565b601f821115610b3e5782821115610b3d57610b0a816109ff565b610b1383610a11565b610b1c85610a11565b6020861015610b29575f90505b808301610b3882840382610aca565b505050505b5b505050565b5f82821c905092915050565b5f610b5e5f1984600802610b43565b1980831691505092915050565b5f610b768383610b4f565b9150826002028217905092915050565b610b8f8261070f565b67ffffffffffffffff811115610ba857610ba76109d2565b5b610bb2825461094c565b610bbd828285610af0565b5f60209050601f831160018114610bee575f8415610bdc578287015190505b610be68582610b6b565b865550610c4d565b601f198416610bfc866109ff565b5f5b82811015610c2357848901518255600182019150602085019450602081019050610bfe565b86831015610c405784890151610c3c601f891682610b4f565b8355505b6001600288020188555050505b505050505050565b610c5e816106df565b82525050565b5f82825260208201905092915050565b5f610c7e8261070f565b610c888185610c64565b9350610c98818560208601610729565b610ca181610737565b840191505092915050565b5f606082019050610cbf5f830186610c55565b8181036020830152610cd18185610c74565b90508181036040830152610ce58184610c74565b905094935050505056fea26469706673582212202d41a56ac779ea4b8da64ee6643526dd7e14e282879de089d1d46a168a03e15464736f6c63430008220033",
}

// VerifierABI is the input ABI used to generate the binding from.
// Deprecated: Use VerifierMetaData.ABI instead.
var VerifierABI = VerifierMetaData.ABI

// VerifierBin is the compiled bytecode used for deploying new contracts.
// Deprecated: Use VerifierMetaData.Bin instead.
var VerifierBin = VerifierMetaData.Bin

// DeployVerifier deploys a new Ethereum contract, binding an instance of Verifier to it.
func DeployVerifier(auth *bind.TransactOpts, backend bind.ContractBackend) (common.Address, *types.Transaction, *Verifier, error) {
	parsed, err := VerifierMetaData.GetAbi()
	if err != nil {
		return common.Address{}, nil, nil, err
	}
	if parsed == nil {
		return common.Address{}, nil, nil, errors.New("GetABI returned nil")
	}

	address, tx, contract, err := bind.DeployContract(auth, *parsed, common.FromHex(VerifierBin), backend)
	if err != nil {
		return common.Address{}, nil, nil, err
	}
	return address, tx, &Verifier{VerifierCaller: VerifierCaller{contract: contract}, VerifierTransactor: VerifierTransactor{contract: contract}, VerifierFilterer: VerifierFilterer{contract: contract}}, nil
}

// Verifier is an auto generated Go binding around an Ethereum contract.
type Verifier struct {
	VerifierCaller     // Read-only binding to the contract
	VerifierTransactor // Write-only binding to the contract
	VerifierFilterer   // Log filterer for contract events
}

// VerifierCaller is an auto generated read-only Go binding around an Ethereum contract.
type VerifierCaller struct {
	contract *bind.BoundContract // Generic contract wrapper for the low level calls
}

// VerifierTransactor is an auto generated write-only Go binding around an Ethereum contract.
type VerifierTransactor struct {
	contract *bind.BoundContract // Generic contract wrapper for the low level calls
}

// VerifierFilterer is an auto generated log filtering Go binding around an Ethereum contract events.
type VerifierFilterer struct {
	contract *bind.BoundContract // Generic contract wrapper for the low level calls
}

// VerifierSession is an auto generated Go binding around an Ethereum contract,
// with pre-set call and transact options.
type VerifierSession struct {
	Contract     *Verifier         // Generic contract binding to set the session for
	CallOpts     bind.CallOpts     // Call options to use throughout this session
	TransactOpts bind.TransactOpts // Transaction auth options to use throughout this session
}

// VerifierCallerSession is an auto generated read-only Go binding around an Ethereum contract,
// with pre-set call options.
type VerifierCallerSession struct {
	Contract *VerifierCaller // Generic contract caller binding to set the session for
	CallOpts bind.CallOpts   // Call options to use throughout this session
}

// VerifierTransactorSession is an auto generated write-only Go binding around an Ethereum contract,
// with pre-set transact options.
type VerifierTransactorSession struct {
	Contract     *VerifierTransactor // Generic contract transactor binding to set the session for
	TransactOpts bind.TransactOpts   // Transaction auth options to use throughout this session
}

// VerifierRaw is an auto generated low-level Go binding around an Ethereum contract.
type VerifierRaw struct {
	Contract *Verifier // Generic contract binding to access the raw methods on
}

// VerifierCallerRaw is an auto generated low-level read-only Go binding around an Ethereum contract.
type VerifierCallerRaw struct {
	Contract *VerifierCaller // Generic read-only contract binding to access the raw methods on
}

// VerifierTransactorRaw is an auto generated low-level write-only Go binding around an Ethereum contract.
type VerifierTransactorRaw struct {
	Contract *VerifierTransactor // Generic write-only contract binding to access the raw methods on
}

// NewVerifier creates a new instance of Verifier, bound to a specific deployed contract.
func NewVerifier(address common.Address, backend bind.ContractBackend) (*Verifier, error) {
	contract, err := bindVerifier(address, backend, backend, backend)
	if err != nil {
		return nil, err
	}
	return &Verifier{VerifierCaller: VerifierCaller{contract: contract}, VerifierTransactor: VerifierTransactor{contract: contract}, VerifierFilterer: VerifierFilterer{contract: contract}}, nil
}

// NewVerifierCaller creates a new read-only instance of Verifier, bound to a specific deployed contract.
func NewVerifierCaller(address common.Address, caller bind.ContractCaller) (*VerifierCaller, error) {
	contract, err := bindVerifier(address, caller, nil, nil)
	if err != nil {
		return nil, err
	}
	return &VerifierCaller{contract: contract}, nil
}

// NewVerifierTransactor creates a new write-only instance of Verifier, bound to a specific deployed contract.
func NewVerifierTransactor(address common.Address, transactor bind.ContractTransactor) (*VerifierTransactor, error) {
	contract, err := bindVerifier(address, nil, transactor, nil)
	if err != nil {
		return nil, err
	}
	return &VerifierTransactor{contract: contract}, nil
}

// NewVerifierFilterer creates a new log filterer instance of Verifier, bound to a specific deployed contract.
func NewVerifierFilterer(address common.Address, filterer bind.ContractFilterer) (*VerifierFilterer, error) {
	contract, err := bindVerifier(address, nil, nil, filterer)
	if err != nil {
		return nil, err
	}
	return &VerifierFilterer{contract: contract}, nil
}

// bindVerifier binds a generic wrapper to an already deployed contract.
func bindVerifier(address common.Address, caller bind.ContractCaller, transactor bind.ContractTransactor, filterer bind.ContractFilterer) (*bind.BoundContract, error) {
	parsed, err := VerifierMetaData.GetAbi()
	if err != nil {
		return nil, err
	}
	return bind.NewBoundContract(address, *parsed, caller, transactor, filterer), nil
}

// Call invokes the (constant) contract method with params as input values and
// sets the output to result. The result type might be a single field for simple
// returns, a slice of interfaces for anonymous returns and a struct for named
// returns.
func (_Verifier *VerifierRaw) Call(opts *bind.CallOpts, result *[]interface{}, method string, params ...interface{}) error {
	return _Verifier.Contract.VerifierCaller.contract.Call(opts, result, method, params...)
}

// Transfer initiates a plain transaction to move funds to the contract, calling
// its default method if one is available.
func (_Verifier *VerifierRaw) Transfer(opts *bind.TransactOpts) (*types.Transaction, error) {
	return _Verifier.Contract.VerifierTransactor.contract.Transfer(opts)
}

// Transact invokes the (paid) contract method with params as input values.
func (_Verifier *VerifierRaw) Transact(opts *bind.TransactOpts, method string, params ...interface{}) (*types.Transaction, error) {
	return _Verifier.Contract.VerifierTransactor.contract.Transact(opts, method, params...)
}

// Call invokes the (constant) contract method with params as input values and
// sets the output to result. The result type might be a single field for simple
// returns, a slice of interfaces for anonymous returns and a struct for named
// returns.
func (_Verifier *VerifierCallerRaw) Call(opts *bind.CallOpts, result *[]interface{}, method string, params ...interface{}) error {
	return _Verifier.Contract.contract.Call(opts, result, method, params...)
}

// Transfer initiates a plain transaction to move funds to the contract, calling
// its default method if one is available.
func (_Verifier *VerifierTransactorRaw) Transfer(opts *bind.TransactOpts) (*types.Transaction, error) {
	return _Verifier.Contract.contract.Transfer(opts)
}

// Transact invokes the (paid) contract method with params as input values.
func (_Verifier *VerifierTransactorRaw) Transact(opts *bind.TransactOpts, method string, params ...interface{}) (*types.Transaction, error) {
	return _Verifier.Contract.contract.Transact(opts, method, params...)
}

// VerifyByIssuer is a free data retrieval call binding the contract method 0x511c91a9.
//
// Solidity: function verifyByIssuer(bytes32 docHash, address issuer) view returns((bool,(uint256,string,string)))
func (_Verifier *VerifierCaller) VerifyByIssuer(opts *bind.CallOpts, docHash [32]byte, issuer common.Address) (VerifyResult, error) {
	var out []interface{}
	err := _Verifier.contract.Call(opts, &out, "verifyByIssuer", docHash, issuer)

	if err != nil {
		return *new(VerifyResult), err
	}

	out0 := *abi.ConvertType(out[0], new(VerifyResult)).(*VerifyResult)

	return out0, err

}

// VerifyByIssuer is a free data retrieval call binding the contract method 0x511c91a9.
//
// Solidity: function verifyByIssuer(bytes32 docHash, address issuer) view returns((bool,(uint256,string,string)))
func (_Verifier *VerifierSession) VerifyByIssuer(docHash [32]byte, issuer common.Address) (VerifyResult, error) {
	return _Verifier.Contract.VerifyByIssuer(&_Verifier.CallOpts, docHash, issuer)
}

// VerifyByIssuer is a free data retrieval call binding the contract method 0x511c91a9.
//
// Solidity: function verifyByIssuer(bytes32 docHash, address issuer) view returns((bool,(uint256,string,string)))
func (_Verifier *VerifierCallerSession) VerifyByIssuer(docHash [32]byte, issuer common.Address) (VerifyResult, error) {
	return _Verifier.Contract.VerifyByIssuer(&_Verifier.CallOpts, docHash, issuer)
}

// RecordHash is a paid mutator transaction binding the contract method 0xb69ac466.
//
// Solidity: function recordHash(bytes32 docHash, string fileType, string description) returns()
func (_Verifier *VerifierTransactor) RecordHash(opts *bind.TransactOpts, docHash [32]byte, fileType string, description string) (*types.Transaction, error) {
	return _Verifier.contract.Transact(opts, "recordHash", docHash, fileType, description)
}

// RecordHash is a paid mutator transaction binding the contract method 0xb69ac466.
//
// Solidity: function recordHash(bytes32 docHash, string fileType, string description) returns()
func (_Verifier *VerifierSession) RecordHash(docHash [32]byte, fileType string, description string) (*types.Transaction, error) {
	return _Verifier.Contract.RecordHash(&_Verifier.TransactOpts, docHash, fileType, description)
}

// RecordHash is a paid mutator transaction binding the contract method 0xb69ac466.
//
// Solidity: function recordHash(bytes32 docHash, string fileType, string description) returns()
func (_Verifier *VerifierTransactorSession) RecordHash(docHash [32]byte, fileType string, description string) (*types.Transaction, error) {
	return _Verifier.Contract.RecordHash(&_Verifier.TransactOpts, docHash, fileType, description)
}

// VerifierHashRecordedIterator is returned from FilterHashRecorded and is used to iterate over the raw logs and unpacked data for HashRecorded events raised by the Verifier contract.
type VerifierHashRecordedIterator struct {
	Event *VerifierHashRecorded // Event containing the contract specifics and raw log

	contract *bind.BoundContract // Generic contract to use for unpacking event data
	event    string              // Event name to use for unpacking event data

	logs chan types.Log        // Log channel receiving the found contract events
	sub  ethereum.Subscription // Subscription for errors, completion and termination
	done bool                  // Whether the subscription completed delivering logs
	fail error                 // Occurred error to stop iteration
}

// Next advances the iterator to the subsequent event, returning whether there
// are any more events found. In case of a retrieval or parsing error, false is
// returned and Error() can be queried for the exact failure.
func (it *VerifierHashRecordedIterator) Next() bool {
	// If the iterator failed, stop iterating
	if it.fail != nil {
		return false
	}
	// If the iterator completed, deliver directly whatever's available
	if it.done {
		select {
		case log := <-it.logs:
			it.Event = new(VerifierHashRecorded)
			if err := it.contract.UnpackLog(it.Event, it.event, log); err != nil {
				it.fail = err
				return false
			}
			it.Event.Raw = log
			return true

		default:
			return false
		}
	}
	// Iterator still in progress, wait for either a data or an error event
	select {
	case log := <-it.logs:
		it.Event = new(VerifierHashRecorded)
		if err := it.contract.UnpackLog(it.Event, it.event, log); err != nil {
			it.fail = err
			return false
		}
		it.Event.Raw = log
		return true

	case err := <-it.sub.Err():
		it.done = true
		it.fail = err
		return it.Next()
	}
}

// Error returns any retrieval or parsing error occurred during filtering.
func (it *VerifierHashRecordedIterator) Error() error {
	return it.fail
}

// Close terminates the iteration process, releasing any pending underlying
// resources.
func (it *VerifierHashRecordedIterator) Close() error {
	it.sub.Unsubscribe()
	return nil
}

// VerifierHashRecorded represents a HashRecorded event raised by the Verifier contract.
type VerifierHashRecorded struct {
	DocHash     [32]byte
	Issuer      common.Address
	Timestamp   *big.Int
	FileType    string
	Description string
	Raw         types.Log // Blockchain specific contextual infos
}

// FilterHashRecorded is a free log retrieval operation binding the contract event 0x028008beba7d4b638e690c40d4c02ddde4f8bf39e85b9e794bf0d2eacffd2243.
//
// Solidity: event HashRecorded(bytes32 indexed docHash, address indexed issuer, uint256 timestamp, string fileType, string description)
func (_Verifier *VerifierFilterer) FilterHashRecorded(opts *bind.FilterOpts, docHash [][32]byte, issuer []common.Address) (*VerifierHashRecordedIterator, error) {

	var docHashRule []interface{}
	for _, docHashItem := range docHash {
		docHashRule = append(docHashRule, docHashItem)
	}
	var issuerRule []interface{}
	for _, issuerItem := range issuer {
		issuerRule = append(issuerRule, issuerItem)
	}

	logs, sub, err := _Verifier.contract.FilterLogs(opts, "HashRecorded", docHashRule, issuerRule)
	if err != nil {
		return nil, err
	}
	return &VerifierHashRecordedIterator{contract: _Verifier.contract, event: "HashRecorded", logs: logs, sub: sub}, nil
}

// WatchHashRecorded is a free log subscription operation binding the contract event 0x028008beba7d4b638e690c40d4c02ddde4f8bf39e85b9e794bf0d2eacffd2243.
//
// Solidity: event HashRecorded(bytes32 indexed docHash, address indexed issuer, uint256 timestamp, string fileType, string description)
func (_Verifier *VerifierFilterer) WatchHashRecorded(opts *bind.WatchOpts, sink chan<- *VerifierHashRecorded, docHash [][32]byte, issuer []common.Address) (event.Subscription, error) {

	var docHashRule []interface{}
	for _, docHashItem := range docHash {
		docHashRule = append(docHashRule, docHashItem)
	}
	var issuerRule []interface{}
	for _, issuerItem := range issuer {
		issuerRule = append(issuerRule, issuerItem)
	}

	logs, sub, err := _Verifier.contract.WatchLogs(opts, "HashRecorded", docHashRule, issuerRule)
	if err != nil {
		return nil, err
	}
	return event.NewSubscription(func(quit <-chan struct{}) error {
		defer sub.Unsubscribe()
		for {
			select {
			case log := <-logs:
				// New log arrived, parse the event and forward to the user
				event := new(VerifierHashRecorded)
				if err := _Verifier.contract.UnpackLog(event, "HashRecorded", log); err != nil {
					// If the signature doesn't match, skip this log.
					if errors.Is(err, bind.ErrEventSignatureMismatch) {
						continue
					}
					return err
				}
				event.Raw = log

				select {
				case sink <- event:
				case err := <-sub.Err():
					return err
				case <-quit:
					return nil
				}
			case err := <-sub.Err():
				return err
			case <-quit:
				return nil
			}
		}
	}), nil
}

// ParseHashRecorded is a log parse operation binding the contract event 0x028008beba7d4b638e690c40d4c02ddde4f8bf39e85b9e794bf0d2eacffd2243.
//
// Solidity: event HashRecorded(bytes32 indexed docHash, address indexed issuer, uint256 timestamp, string fileType, string description)
func (_Verifier *VerifierFilterer) ParseHashRecorded(log types.Log) (*VerifierHashRecorded, error) {
	event := new(VerifierHashRecorded)
	if err := _Verifier.contract.UnpackLog(event, "HashRecorded", log); err != nil {
		return nil, err
	}
	event.Raw = log
	return event, nil
}
