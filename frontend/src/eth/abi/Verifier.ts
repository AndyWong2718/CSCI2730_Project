//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// Verifier
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

export const verifierAbi = [
  {
    type: 'error',
    inputs: [
      { name: 'docHash', internalType: 'DocHash', type: 'bytes32' },
      { name: 'issuer', internalType: 'address', type: 'address' },
    ],
    name: 'AlreadyRecorded',
  },
  { type: 'error', inputs: [], name: 'DescriptionTooLong' },
  { type: 'error', inputs: [], name: 'EmptyDocHash' },
  { type: 'error', inputs: [], name: 'FileTypeTooLong' },
  {
    type: 'event',
    anonymous: false,
    inputs: [
      {
        name: 'docHash',
        internalType: 'DocHash',
        type: 'bytes32',
        indexed: true,
      },
      {
        name: 'issuer',
        internalType: 'address',
        type: 'address',
        indexed: true,
      },
      {
        name: 'timestamp',
        internalType: 'Timestamp',
        type: 'uint256',
        indexed: false,
      },
      {
        name: 'fileType',
        internalType: 'string',
        type: 'string',
        indexed: false,
      },
      {
        name: 'description',
        internalType: 'string',
        type: 'string',
        indexed: false,
      },
    ],
    name: 'HashRecorded',
  },
  {
    type: 'function',
    inputs: [
      { name: 'docHash', internalType: 'DocHash', type: 'bytes32' },
      { name: 'fileType', internalType: 'string', type: 'string' },
      { name: 'description', internalType: 'string', type: 'string' },
    ],
    name: 'recordHash',
    outputs: [],
    stateMutability: 'nonpayable',
  },
  {
    type: 'function',
    inputs: [
      { name: 'docHash', internalType: 'DocHash', type: 'bytes32' },
      { name: 'issuer', internalType: 'address', type: 'address' },
    ],
    name: 'verifyDoc',
    outputs: [
      {
        name: '',
        internalType: 'struct VerifyResult',
        type: 'tuple',
        components: [
          { name: 'isRecorded', internalType: 'bool', type: 'bool' },
          {
            name: 'record',
            internalType: 'struct Record',
            type: 'tuple',
            components: [
              { name: 'timestamp', internalType: 'Timestamp', type: 'uint256' },
              { name: 'fileType', internalType: 'string', type: 'string' },
              { name: 'description', internalType: 'string', type: 'string' },
            ],
          },
        ],
      },
    ],
    stateMutability: 'view',
  },
] as const
