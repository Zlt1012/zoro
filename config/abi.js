const abi = [
  // 0xa0FfB9c1CE1Fe56963B0321B32E7A0302114058b pancake_CLv4
  // 0x7ffe42c4a5deea5b0fec41c94c136cf115597227 uniswap v4
  {
    inputs: [{ internalType: "PoolId", name: "id", type: "bytes32" }],
    name: "getSlot0",
    outputs: [
      { internalType: "uint160", name: "sqrtPriceX96", type: "uint160" },
      { internalType: "int24", name: "tick", type: "int24" },
      { internalType: "uint24", name: "protocolFee", type: "uint24" },
      { internalType: "uint24", name: "lpFee", type: "uint24" },
    ],
    stateMutability: "view",
    type: "function",
  },

  // pancake cl_v4 batchGetSqrtPriceX96
  {
    inputs: [
      {
        internalType: "bytes32[]",
        name: "ids",
        type: "bytes32[]",
      },
    ],
    name: "batchGetSqrtPriceX96",
    outputs: [
      {
        internalType: "uint160[]",
        name: "sqrtPriceX96s",
        type: "uint160[]",
      },
    ],
    stateMutability: "view",
    type: "function",
  },

  // const conAddress = "0xC697d2898e0D09264376196696c51D7aBbbAA4a9"; pancake_LBv4
  // {
  //   inputs: [{ internalType: "PoolId", name: "id", type: "bytes32" }],
  //   name: "getSlot0",
  //   outputs: [
  //     { internalType: "uint24", name: "activeId", type: "uint24" },
  //     { internalType: "uint24", name: "protocolFee", type: "uint24" },
  //     { internalType: "uint24", name: "lpFee", type: "uint24" },
  //   ],
  //   stateMutability: "view",
  //   type: "function",
  // },
  {
    // v2
    inputs: [
      {
        internalType: "address[]",
        name: "tokenList",
        type: "address[]",
      },
      {
        internalType: "address[]",
        name: "addressList",
        type: "address[]",
      },
    ],
    name: "mulGetBalance",
    outputs: [
      {
        internalType: "uint256[]",
        name: "balance",
        type: "uint256[]",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    // v3
    inputs: [
      {
        internalType: "address[]",
        name: "tokenAddressArray",
        type: "address[]",
      },
    ],
    name: "mullcallSlot0",
    outputs: [
      {
        internalType: "uint160[]",
        name: "priceList",
        type: "uint160[]",
      },
    ],
    stateMutability: "view",
    type: "function",
  },
];

module.exports = abi;
