'use client'
import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Wallet, TrendingUp, History, Image as ImageIcon, Search, ArrowUpRight, ArrowDownLeft, ExternalLink, Copy, Check, RefreshCw, Zap, AlertCircle, BarChart3, Layers, X } from 'lucide-react'
import { fetchETHBalance, fetchTokenBalances, fetchTransactions, fetchNFTs, fetchTokenPrices, shortenAddress, formatUSD, formatNumber, isValidEVMAddress, TokenBalance, Transaction, NFT } from '@/utils/api'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'

type Tab = 'portfolio'|'transactions'|'nfts'
const DEMO = '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045'

export default function Home() {
  const [address, setAddress] = useState('')
  const [input, setInput] = useState('')
  const [tab, setTab] = useState<Tab>('portfolio')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [ethBal, setEthBal] = useState('0')
  const [tokens, setTokens] = useState<TokenBalance[]>([])
  const [txs, setTxs] = useState<Transaction[]>([])
  const [nfts, setNfts] = useState<NFT[]>([])
  const [ethPrice, setEthPrice] = useState(0)
  const [ethChange, setEthChange] = useState(0)
  const [total, setTotal] = useState(0)

  const load = useCallback(async (addr: string) => {
    setLoading(true); setError('')
    try {
      const [bal, toks, txList, nftList, price] = await Promise.all([
        fetchETHBalance(addr), fetchTokenBalances(addr), fetchTransactions(addr), fetchNFTs(addr), fetchTokenPrices()
      ])
      setEthBal(bal); setTokens(toks); setTxs(txList); setNfts(nftList)
      setEthPrice(price.usd); setEthChange(price.usd_24h_change)
      setTotal(parseFloat(bal)*price.usd + toks.reduce((s,t)=>s+t.value,0))
    } catch { setError('Không thể tải dữ liệu. Thử lại nhé.') }
    finally { setLoading(false) }
  }, [])

  const submit = () => {
    const v = input.trim()
    if (!isValidEVMAddress(v)) { setError('Địa chỉ không hợp lệ (phải bắt đầu bằng 0x + 40 ký tự hex)'); return }
    setAddress(v); load(v)
  }

  const demo = () => { setInput(DEMO); setAddress(DEMO); load(DEMO) }
  const copy = () => { navigator.clipboard.writeText(address); setCopied(true); setTimeout(()=>setCopied(false),2000) }
  const reset = () => { setAddress(''); setInput(''); setTokens([]); setTxs([]); setNfts([]) }

  const pieData = [
    { name:'ETH', value: parseFloat(ethBal)*ethPrice, color:'#627EEA' },
    ...tokens.slice(0,5).map((t,i)=>({ name:t.symbol, value:t.value, color:['#00D4FF','#7B61FF','#FFD700','#FF6B6B','#4ECDC4'][i] }))
  ].filter(d=>d.value>0)

  const Skeleton = () => <div className="h-4 shimmer-bg rounded w-full mb-2" />

  return (
    <div className="min-h-screen" style={{background:'#0A0E1A'}}>
      <div className="fixed inset-0 pointer-events-none" style={{zIndex:0}}>
        <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full" style={{background:'rgba(0,212,255,0.04)',filter:'blur(80px)'}}/>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full" style={{background:'rgba(123,97,255,0.04)',filter:'blur(80px)'}}/>
      </div>

      <header className="relative glass px-4 py-4" style={{zIndex:10,borderBottom:'1px solid rgba(255,255,255,0.05)'}}>
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{background:'linear-gradient(135deg,#00D4FF,#7B61FF)'}}>
              <Zap size={18} color="#0A0E1A"/>
            </div>
            <div>
              <div className="font-bold text-white" style={{fontFamily:'Space Grotesk',lineHeight:1}}>EVMfolio</div>
              <div style={{color:'rgba(255,255,255,0.3)',fontSize:11}}>Web3 Portfolio Tracker</div>
            </div>
          </div>
          <div style={{color:'rgba(255,255,255,0.25)',fontSize:12}}>Ethereum Mainnet</div>
        </div>
      </header>

      <main className="relative max-w-6xl mx-auto px-4 py-8" style={{zIndex:10}}>
        {!address ? (
          <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} className="max-w-xl mx-auto text-center">
            <h2 className="text-4xl font-bold mb-2" style={{fontFamily:'Space Grotesk'}}>
              <span className="gradient-text">Track Any</span><br/><span className="text-white">EVM Wallet</span>
            </h2>
            <p style={{color:'rgba(255,255,255,0.35)',fontSize:14,marginBottom:'2rem'}}>Portfolio · Transactions · NFTs</p>
            <div className="glass rounded-2xl p-6">
              <div className="flex gap-3 mb-3">
                <div className="flex-1 relative">
                  <Wallet size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{color:'rgba(255,255,255,0.3)'}}/>
                  <input className="w-full rounded-xl pl-9 pr-4 py-3 text-sm text-white placeholder-white/25 focus:outline-none"
                    style={{background:'rgba(255,255,255,0.05)',border:'1px solid rgba(255,255,255,0.1)',fontFamily:'Space Grotesk'}}
                    placeholder="0x... địa chỉ ví EVM"
                    value={input} onChange={e=>{setInput(e.target.value);setError('')}}
                    onKeyDown={e=>e.key==='Enter'&&submit()}
                  />
                </div>
                <button onClick={submit} className="px-5 py-3 rounded-xl font-bold text-sm flex items-center gap-2"
                  style={{background:'linear-gradient(135deg,#00D4FF,#7B61FF)',color:'#0A0E1A',fontFamily:'Space Grotesk'}}>
                  <Search size={14}/> Track
                </button>
              </div>
              {error && <div className="flex items-center gap-2 mb-3" style={{color:'#f87171',fontSize:12}}><AlertCircle size={13}/>{error}</div>}
              <button onClick={demo} className="w-full py-2.5 rounded-xl text-sm transition-all"
                style={{border:'1px solid rgba(0,212,255,0.2)',color:'rgba(0,212,255,0.7)',fontFamily:'Space Grotesk'}}>
                ✦ Thử với ví Vitalik
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3 mt-6">
              {[[BarChart3,'Portfolio','Tokens & số dư'],[History,'Transactions','Lịch sử giao dịch'],[ImageIcon,'NFTs','Bộ sưu tập']].map(([Icon,l,s]:any)=>(
                <div key={l} className="glass rounded-xl p-4 text-center">
                  <Icon size={18} style={{color:'rgba(0,212,255,0.6)',margin:'0 auto 8px'}}/>
                  <p className="text-white text-sm font-medium">{l}</p>
                  <p style={{color:'rgba(255,255,255,0.3)',fontSize:11}}>{s}</p>
                </div>
              ))}
            </div>
          </motion.div>
        ) : (
          <AnimatePresence>
            <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}}>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{background:'rgba(0,212,255,0.1)',border:'1px solid rgba(0,212,255,0.2)'}}>
                    <Wallet size={20} style={{color:'#00D4FF'}}/>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-white font-bold" style={{fontFamily:'Space Grotesk'}}>{shortenAddress(address)}</span>
                      <button onClick={copy} style={{color:'rgba(255,255,255,0.3)'}} className="hover:text-cyan-400 transition-colors">
                        {copied?<Check size={13} style={{color:'#4ade80'}}/>:<Copy size={13}/>}
                      </button>
                      <a href={`https://etherscan.io/address/${address}`} target="_blank" rel="noopener noreferrer" style={{color:'rgba(255,255,255,0.3)'}}>
                        <ExternalLink size={13}/>
                      </a>
                    </div>
                    <p style={{color:'rgba(255,255,255,0.3)',fontSize:12}}>{total>0?`Tổng: ${formatUSD(total)}`:'Đang tải...'}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={()=>load(address)} className="p-2 rounded-lg glass glass-hover transition-colors" style={{color:'rgba(255,255,255,0.5)'}}>
                    <RefreshCw size={15} className={loading?'animate-spin':''}/>
                  </button>
                  <button onClick={reset} className="p-2 rounded-lg glass glass-hover transition-colors" style={{color:'rgba(255,255,255,0.5)'}}>
                    <X size={15}/>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                {[
                  {l:'Tổng giá trị',v:formatUSD(total),s:`${parseFloat(ethBal).toFixed(4)} ETH`,c:'#00D4FF'},
                  {l:'Giá ETH',v:formatUSD(ethPrice),s:`${ethChange>=0?'+':''}${ethChange.toFixed(2)}% 24h`,c:ethChange>=0?'#4ade80':'#f87171'},
                  {l:'Tokens',v:tokens.length.toString(),s:`${formatUSD(tokens.reduce((s,t)=>s+t.value,0))}`,c:'#7B61FF'},
                  {l:'NFTs',v:nfts.length.toString(),s:'Collectibles',c:'#FFD700'},
                ].map(({l,v,s,c})=>(
                  <div key={l} className="glass rounded-xl p-4">
                    {loading?<><Skeleton/><Skeleton/></>:<>
                      <p style={{color:'rgba(255,255,255,0.4)',fontSize:12,marginBottom:4}}>{l}</p>
                      <p className="text-lg font-bold" style={{color:c,fontFamily:'Space Grotesk'}}>{v}</p>
                      <p style={{color:'rgba(255,255,255,0.3)',fontSize:12}}>{s}</p>
                    </>}
                  </div>
                ))}
              </div>

              <div className="flex gap-1 mb-5 glass rounded-xl p-1 w-fit">
                {([['portfolio','Portfolio',BarChart3],['transactions','Giao dịch',History],['nfts','NFTs',ImageIcon]] as const).map(([id,l,Icon])=>(
                  <button key={id} onClick={()=>setTab(id)}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all"
                    style={tab===id?{background:'rgba(0,212,255,0.1)',color:'white',border:'1px solid rgba(0,212,255,0.2)'}:{color:'rgba(255,255,255,0.4)'}}>
                    <Icon size={14}/>{l}
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                {tab==='portfolio' && (
                  <motion.div key="p" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0}}>
                    <div className="grid md:grid-cols-5 gap-4">
                      <div className="md:col-span-3 glass rounded-2xl p-5">
                        <h3 className="font-bold text-white mb-4 flex items-center gap-2" style={{fontFamily:'Space Grotesk'}}>
                          <Layers size={16} style={{color:'#00D4FF'}}/> Token Balances
                        </h3>
                        <div className="space-y-2 overflow-y-auto scrollbar-thin" style={{maxHeight:360}}>
                          <div className="flex items-center gap-3 p-3 rounded-xl" style={{background:'rgba(255,255,255,0.02)'}}>
                            <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold" style={{background:'rgba(98,126,234,0.2)',color:'#627EEA'}}>Ξ</div>
                            <div className="flex-1">
                              <p className="text-white text-sm font-medium">Ethereum</p>
                              <p style={{color:'rgba(255,255,255,0.3)',fontSize:12}}>{parseFloat(ethBal).toFixed(6)} ETH</p>
                            </div>
                            <div className="text-right">
                              <p className="text-white text-sm" style={{fontFamily:'Space Grotesk'}}>{formatUSD(parseFloat(ethBal)*ethPrice)}</p>
                              <p style={{fontSize:12,color:ethChange>=0?'#4ade80':'#f87171'}}>{ethChange>=0?'+':''}{ethChange.toFixed(2)}%</p>
                            </div>
                          </div>
                          {loading ? [...Array(4)].map((_,i)=>(
                            <div key={i} className="flex items-center gap-3 p-3">
                              <div className="w-9 h-9 rounded-full shimmer-bg"/>
                              <div className="flex-1"><Skeleton/><Skeleton/></div>
                              <div className="w-20"><Skeleton/></div>
                            </div>
                          )) : tokens.length===0 ? (
                            <p style={{color:'rgba(255,255,255,0.25)',fontSize:13,textAlign:'center',padding:'2rem 0'}}>Không tìm thấy ERC-20 token có giá trị</p>
                          ) : tokens.map(t=>(
                            <div key={t.address} className="flex items-center gap-3 p-3 rounded-xl" style={{background:'rgba(255,255,255,0.02)'}}>
                              <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold overflow-hidden" style={{background:'rgba(255,255,255,0.05)',color:'rgba(255,255,255,0.5)'}}>
                                {t.logo?<img src={t.logo} alt={t.symbol} className="w-full h-full object-cover" onError={e=>{(e.target as HTMLImageElement).style.display='none'}}/>:t.symbol.slice(0,2)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-white text-sm font-medium">{t.name}</p>
                                <p style={{color:'rgba(255,255,255,0.3)',fontSize:12}}>{formatNumber(t.balance,4)} {t.symbol}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-white text-sm" style={{fontFamily:'Space Grotesk'}}>{formatUSD(t.value)}</p>
                                <p style={{fontSize:12,color:t.change24h>=0?'#4ade80':'#f87171'}}>{t.change24h>=0?'+':''}{t.change24h.toFixed(2)}%</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="md:col-span-2 glass rounded-2xl p-5">
                        <h3 className="font-bold text-white mb-4 flex items-center gap-2" style={{fontFamily:'Space Grotesk'}}>
                          <BarChart3 size={16} style={{color:'#7B61FF'}}/> Phân bổ tài sản
                        </h3>
                        {!loading && pieData.length>0 ? <>
                          <ResponsiveContainer width="100%" height={180}>
                            <PieChart>
                              <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                                {pieData.map((e,i)=><Cell key={i} fill={e.color} opacity={0.85}/>)}
                              </Pie>
                              <Tooltip formatter={(v:any)=>formatUSD(v)} contentStyle={{background:'#1E2D4E',border:'1px solid rgba(0,212,255,0.2)',borderRadius:8,color:'#fff',fontSize:12}}/>
                            </PieChart>
                          </ResponsiveContainer>
                          <div className="space-y-2 mt-2">
                            {pieData.slice(0,5).map(d=>(
                              <div key={d.name} className="flex items-center justify-between text-xs">
                                <div className="flex items-center gap-2">
                                  <div className="w-2.5 h-2.5 rounded-full" style={{background:d.color}}/>
                                  <span style={{color:'rgba(255,255,255,0.6)'}}>{d.name}</span>
                                </div>
                                <span className="text-white" style={{fontFamily:'Space Grotesk'}}>{total>0?((d.value/total)*100).toFixed(1):0}%</span>
                              </div>
                            ))}
                          </div>
                        </> : <div style={{height:180,display:'flex',alignItems:'center',justifyContent:'center',color:'rgba(255,255,255,0.2)',fontSize:13}}>
                          {loading?<div className="w-24 h-24 rounded-full shimmer-bg"/>:'Không có dữ liệu'}
                        </div>}
                      </div>
                    </div>
                  </motion.div>
                )}

                {tab==='transactions' && (
                  <motion.div key="t" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0}}>
                    <div className="glass rounded-2xl p-5">
                      <h3 className="font-bold text-white mb-4 flex items-center gap-2" style={{fontFamily:'Space Grotesk'}}>
                        <History size={16} style={{color:'#00D4FF'}}/> Lịch sử giao dịch
                        <span className="ml-auto" style={{color:'rgba(255,255,255,0.3)',fontSize:12,fontWeight:400}}>{txs.length} giao dịch</span>
                      </h3>
                      {loading ? [...Array(6)].map((_,i)=>(
                        <div key={i} className="flex items-center gap-3 p-3 mb-2">
                          <div className="w-9 h-9 rounded-xl shimmer-bg flex-shrink-0"/>
                          <div className="flex-1"><Skeleton/><Skeleton/></div>
                          <div className="w-16"><Skeleton/></div>
                        </div>
                      )) : txs.length===0 ? (
                        <div style={{textAlign:'center',padding:'4rem 0',color:'rgba(255,255,255,0.25)'}}>
                          <History size={32} style={{margin:'0 auto 12px',opacity:0.3}}/><p>Không tìm thấy giao dịch</p>
                        </div>
                      ) : (
                        <div className="space-y-1 overflow-y-auto scrollbar-thin" style={{maxHeight:560}}>
                          {txs.map(tx=>(
                            <div key={tx.hash} className="flex items-center gap-3 p-3 rounded-xl group" style={{background:'rgba(255,255,255,0.01)'}}>
                              <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                                style={tx.type==='receive'?{background:'rgba(74,222,128,0.1)',color:'#4ade80'}:{background:'rgba(248,113,113,0.1)',color:'#f87171'}}>
                                {tx.type==='receive'?<ArrowDownLeft size={15}/>:<ArrowUpRight size={15}/>}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-medium" style={tx.type==='receive'?{color:'#4ade80'}:{color:'#f87171'}}>
                                    {tx.type==='receive'?'Nhận':'Gửi'}
                                  </span>
                                  {!tx.success&&<span style={{fontSize:11,background:'rgba(248,113,113,0.2)',color:'#f87171',padding:'1px 6px',borderRadius:4}}>Thất bại</span>}
                                </div>
                                <p style={{color:'rgba(255,255,255,0.3)',fontSize:12}}>
                                  {tx.type==='receive'?`Từ: ${shortenAddress(tx.from)}`:`Đến: ${shortenAddress(tx.to)}`}
                                  {' · '}{new Date(tx.timestamp).toLocaleDateString('vi-VN')}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="text-right">
                                  <p style={{fontFamily:'Space Grotesk',fontSize:13,color:tx.type==='receive'?'#4ade80':'rgba(255,255,255,0.6)'}}>
                                    {tx.type==='receive'?'+':'-'}{tx.value.toFixed(4)} ETH
                                  </p>
                                  {ethPrice>0&&<p style={{fontSize:11,color:'rgba(255,255,255,0.2)'}}>{formatUSD(tx.value*ethPrice)}</p>}
                                </div>
                                <a href={`https://etherscan.io/tx/${tx.hash}`} target="_blank" rel="noopener noreferrer"
                                  className="opacity-0 group-hover:opacity-100 transition-opacity" style={{color:'rgba(255,255,255,0.3)'}}>
                                  <ExternalLink size={13}/>
                                </a>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {tab==='nfts' && (
                  <motion.div key="n" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0}}>
                    <div className="glass rounded-2xl p-5">
                      <h3 className="font-bold text-white mb-4 flex items-center gap-2" style={{fontFamily:'Space Grotesk'}}>
                        <ImageIcon size={16} style={{color:'#FFD700'}}/> NFT Collection
                        <span className="ml-auto" style={{color:'rgba(255,255,255,0.3)',fontSize:12,fontWeight:400}}>{nfts.length} items</span>
                      </h3>
                      {loading ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                          {[...Array(8)].map((_,i)=><div key={i} className="rounded-xl overflow-hidden"><div className="aspect-square shimmer-bg"/><div className="p-2"><Skeleton/></div></div>)}
                        </div>
                      ) : nfts.length===0 ? (
                        <div style={{textAlign:'center',padding:'4rem 0',color:'rgba(255,255,255,0.25)'}}>
                          <ImageIcon size={32} style={{margin:'0 auto 12px',opacity:0.3}}/><p>Không tìm thấy NFT</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                          {nfts.map((nft,i)=>(
                            <motion.div key={`${nft.contractAddress}-${nft.tokenId}`}
                              initial={{opacity:0,scale:0.9}} animate={{opacity:1,scale:1}} transition={{delay:i*0.04}}
                              className="glass rounded-xl overflow-hidden cursor-pointer group"
                              onClick={()=>nft.permalink&&window.open(nft.permalink,'_blank')}>
                              <div className="aspect-square relative overflow-hidden" style={{background:'rgba(255,255,255,0.03)'}}>
                                {nft.image?<img src={nft.image} alt={nft.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"/>
                                  :<div className="w-full h-full flex items-center justify-center"><ImageIcon size={24} style={{color:'rgba(255,255,255,0.15)'}}/></div>}
                              </div>
                              <div className="p-2.5">
                                <p className="text-white text-xs font-medium truncate">{nft.name}</p>
                                <p style={{color:'rgba(255,255,255,0.3)',fontSize:11}} className="truncate">{nft.collection}</p>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>
        )}
      </main>

      <footer className="relative py-6 px-4 mt-12" style={{zIndex:10,borderTop:'1px solid rgba(255,255,255,0.05)'}}>
        <div className="max-w-6xl mx-auto flex justify-between items-center" style={{color:'rgba(255,255,255,0.2)',fontSize:12}}>
          <p>EVMfolio — Dữ liệu từ Ethplorer & OpenSea</p>
          <a href="https://etherscan.io" target="_blank" rel="noopener noreferrer" style={{color:'rgba(255,255,255,0.2)'}}>Etherscan ↗</a>
        </div>
      </footer>
    </div>
  )
}
