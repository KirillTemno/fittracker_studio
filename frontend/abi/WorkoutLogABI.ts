// Auto-generated - Do not edit manually
export const WorkoutLogABI = [
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "user",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "workoutId",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "uint256",
        "name": "timestamp",
        "type": "uint256"
      },
      {
        "indexed": false,
        "internalType": "enum WorkoutLog.ActivityType",
        "name": "activityType",
        "type": "uint8"
      },
      {
        "indexed": false,
        "internalType": "bytes32",
        "name": "descriptionHash",
        "type": "bytes32"
      }
    ],
    "name": "WorkoutLogged",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": true,
        "internalType": "address",
        "name": "user",
        "type": "address"
      },
      {
        "indexed": true,
        "internalType": "uint256",
        "name": "workoutId",
        "type": "uint256"
      }
    ],
    "name": "WorkoutRemoved",
    "type": "event"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "name": "dailyOverviews",
    "outputs": [
      {
        "internalType": "euint32",
        "name": "totalDuration",
        "type": "bytes32"
      },
      {
        "internalType": "euint32",
        "name": "avgIntensity",
        "type": "bytes32"
      },
      {
        "internalType": "uint256",
        "name": "workoutCount",
        "type": "uint256"
      },
      {
        "internalType": "bool",
        "name": "initialized",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "user",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "day",
        "type": "uint256"
      }
    ],
    "name": "getDailyOverview",
    "outputs": [
      {
        "internalType": "euint32",
        "name": "totalDuration",
        "type": "bytes32"
      },
      {
        "internalType": "euint32",
        "name": "avgIntensity",
        "type": "bytes32"
      },
      {
        "internalType": "uint256",
        "name": "workoutCount",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "user",
        "type": "address"
      }
    ],
    "name": "getTodayWorkoutCount",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "user",
        "type": "address"
      }
    ],
    "name": "getUserWorkoutIds",
    "outputs": [
      {
        "internalType": "uint256[]",
        "name": "",
        "type": "uint256[]"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "user",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "workoutId",
        "type": "uint256"
      }
    ],
    "name": "getWorkout",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "timestamp",
        "type": "uint256"
      },
      {
        "internalType": "enum WorkoutLog.ActivityType",
        "name": "activityType",
        "type": "uint8"
      },
      {
        "internalType": "bytes32",
        "name": "descriptionHash",
        "type": "bytes32"
      },
      {
        "internalType": "euint16",
        "name": "encryptedDuration",
        "type": "bytes32"
      },
      {
        "internalType": "euint8",
        "name": "encryptedIntensity",
        "type": "bytes32"
      },
      {
        "internalType": "euint8",
        "name": "encryptedCalBurned",
        "type": "bytes32"
      },
      {
        "internalType": "euint8",
        "name": "encryptedHeartRate",
        "type": "bytes32"
      },
      {
        "internalType": "euint8",
        "name": "encryptedDistance",
        "type": "bytes32"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "enum WorkoutLog.ActivityType",
        "name": "activityType",
        "type": "uint8"
      },
      {
        "internalType": "string",
        "name": "description",
        "type": "string"
      },
      {
        "internalType": "externalEuint16",
        "name": "encryptedDuration",
        "type": "bytes32"
      },
      {
        "internalType": "bytes",
        "name": "durationProof",
        "type": "bytes"
      },
      {
        "internalType": "externalEuint8",
        "name": "encryptedIntensity",
        "type": "bytes32"
      },
      {
        "internalType": "bytes",
        "name": "intensityProof",
        "type": "bytes"
      },
      {
        "internalType": "externalEuint8",
        "name": "encryptedCalBurned",
        "type": "bytes32"
      },
      {
        "internalType": "bytes",
        "name": "calBurnedProof",
        "type": "bytes"
      },
      {
        "internalType": "externalEuint8",
        "name": "encryptedHeartRate",
        "type": "bytes32"
      },
      {
        "internalType": "bytes",
        "name": "heartRateProof",
        "type": "bytes"
      },
      {
        "internalType": "externalEuint8",
        "name": "encryptedDistance",
        "type": "bytes32"
      },
      {
        "internalType": "bytes",
        "name": "distanceProof",
        "type": "bytes"
      }
    ],
    "name": "logWorkout",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "workoutId",
        "type": "uint256"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      }
    ],
    "name": "nextWorkoutId",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "protocolId",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "pure",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "uint256",
        "name": "workoutId",
        "type": "uint256"
      }
    ],
    "name": "removeWorkout",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "name": "userWorkoutIds",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "",
        "type": "address"
      },
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "name": "workouts",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "timestamp",
        "type": "uint256"
      },
      {
        "internalType": "enum WorkoutLog.ActivityType",
        "name": "activityType",
        "type": "uint8"
      },
      {
        "internalType": "bytes32",
        "name": "descriptionHash",
        "type": "bytes32"
      },
      {
        "internalType": "euint16",
        "name": "encryptedDuration",
        "type": "bytes32"
      },
      {
        "internalType": "euint8",
        "name": "encryptedIntensity",
        "type": "bytes32"
      },
      {
        "internalType": "euint8",
        "name": "encryptedCalBurned",
        "type": "bytes32"
      },
      {
        "internalType": "euint8",
        "name": "encryptedHeartRate",
        "type": "bytes32"
      },
      {
        "internalType": "euint8",
        "name": "encryptedDistance",
        "type": "bytes32"
      },
      {
        "internalType": "bool",
        "name": "exists",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  }
] as const;
