import Client, { Network, Environment } from '@hgraph.io/sdk'
import * as dotenv from 'dotenv'
dotenv.config()

const client = new Client({
  network: Network.HederaMainnet,
  environment: Environment.Development,
  headers: {
    'x-api-key': process.env.HGRAPH_API_KEY,
  },
})

const TOKEN_TRANSFERS_STREAM = `
subscription tokenTransfer($tokenId: bigint!) {
  token_transfer_stream(
    batch_size: 1
    cursor: {initial_value: {consensus_timestamp: 0}}
    where: {token_id: {_eq: $tokenId}}
  ) {
    account_id
    amount
    token_id
    transaction {
      id
      type
    }
  }
}
`

// For transaction types see: https://github.com/hiero-ledger/hiero-mirror-node/blob/6fdaf74a87a2e13a9f233597f38d99e5450e97d9/rest/model/transactionType.js#L14
async function main() {
  const subscription = client.subscribe(
    {
      query: TOKEN_TRANSFERS_STREAM,
      variables: { tokenId: 456858 },
    },
    {
      // handle the data
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      next: ({ data }: any) => {
        console.dir(data, { depth: null })
      },
      error: (e) => {
        console.error(e)
      },
      complete: () => {
        console.log('Optionally do some cleanup')
      },
    },
  )

  // clear subscription
  // setTimeout(subscription.unsubscribe, 6000)
}

export { main }

if (require.main === module) {
  main()
}
