export async function fetchETHBalance(address: string): Promise<string> {
  try {
    const res = await fetch('https://eth.public-rpc.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc:'2.0', method:'eth_getBalance', params:[address,'latest'], id:1 })
    })
    const data = await res.json()
    return (Number(BigInt(data.result)) / 1e18).toFixed(6)
  } catch { return '0' }
}

export async function fetchTokenBalances(address: string): Promise<TokenBalance[]> {
  try {
    const res = await fetch(`https://api.ethplorer.io/getAddressInfo/${address}?apiKey=freekey`)
    const data = await res.json()
    if (!data.tokens) return []
    return data.tokens.slice(0,20)
      .filter((t: any) => {
        const bal = t.balance / Math.pow(10, t.tokenInfo.decimals||18)
        return bal > 0.0001 && t.tokenInfo.price?.rate
      })
      .map((t: any) => {
        const balance = t.balance / Math.pow(10, t.tokenInfo.decimals||18)
        const price = t.tokenInfo.price?.rate || 0
        return { symbol: t.tokenInfo.symbol||'?', name: t.tokenInfo.name||'Unknown', balance, price, value: balance*price, change24h: t.tokenInfo.price?.diff||0, address: t.tokenInfo.address, logo: t.tokenInfo.image ? `https://ethplorer.io${t.tokenInfo.image}` : null }
      }).sort((a: any,b: any) => b.value - a.value)
  } catch { return [] }
}

export async function fetchTransactions(address: string): Promise<Transaction[]> {
  try {
    const res = await fetch(`https://api.ethplorer.io/getAddressTransactions/${address}?apiKey=freekey&limit=50`)
    const data = await res.json()
    if (!Array.isArray(data)) return []
    return data.map((tx: any) => ({
      hash: tx.hash, from: tx.from, to: tx.to||'', value: tx.value||0,
      timestamp: tx.timestamp*1000, success: tx.success!==false,
      type: tx.from?.toLowerCase()===address.toLowerCase() ? 'send' : 'receive'
    }))
  } catch { return [] }
}

export async function fetchNFTs(address: string): Promise<NFT[]> {
  try {
    const res = await fetch(`https://api.opensea.io/api/v2/chain/ethereum/account/${address}/nfts?limit=20`, { headers:{accept:'application/json'} })
    if (!res.ok) return []
    const data = await res.json()
    return (data.nfts||[]).map((n: any) => ({
      tokenId: n.identifier, name: n.name||`#${n.identifier}`,
      collection: n.collection, image: n.image_url||null,
      contractAddress: n.contract, permalink: n.opensea_url
    }))
  } catch { return [] }
}

export async function fetchTokenPrices(): Promise<{usd:number,usd_24h_change:number}> {
  try {
    const res = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd&include_24hr_change=true')
    const data = await res.json()
    return { usd: data.ethereum?.usd||0, usd_24h_change: data.ethereum?.usd_24h_change||0 }
  } catch { return { usd:0, usd_24h_change:0 } }
}

export const shortenAddress = (a: string) => a ? `${a.slice(0,6)}...${a.slice(-4)}` : ''
export const formatUSD = (n: number) => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n)
export const formatNumber = (n: number, d=2) => n>=1e6?`${(n/1e6).toFixed(1)}M`:n>=1e3?`${(n/1e3).toFixed(1)}K`:n.toFixed(d)
export const isValidEVMAddress = (a: string) => /^0x[a-fA-F0-9]{40}$/.test(a)

export interface TokenBalance { symbol:string; name:string; balance:number; price:number; value:number; change24h:number; address:string; logo:string|null }
export interface Transaction { hash:string; from:string; to:string; value:number; timestamp:number; success:boolean; type:'send'|'receive' }
export interface NFT { tokenId:string; name:string; collection:string; image:string|null; contractAddress:string; permalink:string|null }
