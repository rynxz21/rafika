import React, { Suspense, useState, useRef, useEffect, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { 
  OrbitControls, Float, Stars, useTexture, 
  PerspectiveCamera, Sparkles, Environment
} from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { motion, AnimatePresence } from 'framer-motion'
import { Volume2, VolumeX, Lock, Unlock, ArrowRight } from 'lucide-react'
import * as THREE from 'three'

// --- DATA ---
const galleryData = [
  { url: "/foto1.jpg", quote: "Setiap senyummu adalah alasan hariku jauh lebih indah." },
  { url: "/foto2.jpg", quote: "Dalam diam pun, pesonamu selalu punya cara untuk bercerita." },
  { url: "/foto3.jpg", quote: "Terima kasih sudah menjadi bagian paling berharga dalam hidupku." }
];

const secretData = [
  { url: "/foto4.jpg", quote: "Momen favoritku adalah saat bersamamu." },
  { url: "/foto5.jpg", quote: "Untuk selamanya, hanya kamu." }
];

// --- 💖 COMPONENT: HOLOGRAPHIC HEARTS ---
function HolographicHearts({ count = 15 }) {
  const mesh = useRef()
  const dummy = useMemo(() => new THREE.Object3D(), [])
  
  // Membuat bentuk hati sederhana
  const heartShape = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(0, 0)
    s.bezierCurveTo(0, -0.1, -0.2, -0.1, -0.2, 0.1)
    s.bezierCurveTo(-0.2, 0.3, 0, 0.4, 0, 0.5)
    s.bezierCurveTo(0, 0.4, 0.2, 0.3, 0.2, 0.1)
    s.bezierCurveTo(0.2, -0.1, 0, -0.1, 0, 0)
    return s
  }, [])

  const particles = useMemo(() => {
    const temp = []
    for (let i = 0; i < count; i++) {
      temp.push({
        t: Math.random() * 100,
        speed: 0.005 + Math.random() * 0.01,
        pos: [ (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 2 ]
      })
    }
    return temp
  }, [count])

  useFrame((state) => {
    particles.forEach((p, i) => {
      p.t += p.speed
      const scale = Math.sin(p.t) * 0.5 + 0.5
      dummy.position.set(p.pos[0], p.pos[1] + Math.sin(p.t) * 0.5, p.pos[2])
      dummy.rotation.set(0, 0, Math.sin(p.t) * Math.PI)
      dummy.scale.set(scale * 0.4, scale * 0.4, scale * 0.4)
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[null, null, count]}>
      <shapeGeometry args={[heartShape]} />
      <meshStandardMaterial 
        color="#ffccff" 
        transparent 
        opacity={0.4} 
        metalness={1} 
        roughness={0.1}
        emissive="#ff00ff"
        emissiveIntensity={0.5}
      />
    </instancedMesh>
  )
}

// --- ✨ NEW ANIMATION: COSMIC SHOWER ---
function CosmicShower({ active }) {
  return active ? (
    <group>
      <Sparkles count={300} scale={30} size={2} speed={1.5} color="#FFD700" opacity={0.6} />
      <Stars radius={50} depth={50} count={5000} factor={7} saturation={0} fade speed={2} />
    </group>
  ) : null
}

// --- 🖼️ PHOTO FRAME (MULTICOLOR FIREFLIES + HEARTS) ---
function PhotoFrame({ url }) {
  const texture = useTexture(url)
  return (
    <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
      <group>
        {/* KUNANG-KUNANG TIGA WARNA */}
        <Sparkles count={50} scale={5} size={3} speed={0.5} color="#FFB6C1" opacity={1} /> {/* Pink */}
        <Sparkles count={50} scale={5} size={3} speed={0.7} color="#FFD700" opacity={1} /> {/* Kuning */}
        <Sparkles count={50} scale={5} size={2} speed={0.4} color="#FFFFFF" opacity={1} /> {/* Putih */}
        
        {/* HATI HOLO KECIL */}
        <HolographicHearts count={12} />

        {/* FRAME HITAM CLEAN */}
        <mesh>
          <boxGeometry args={[3.3, 4.3, 0.05]} />
          <meshStandardMaterial color="#050505" metalness={0.9} roughness={0.1} />
        </mesh>
        
        {/* BORDER PUTIH TIPIS */}
        <mesh position={[0, 0, 0.026]}>
          <planeGeometry args={[3.06, 4.06]} />
          <meshBasicMaterial color="white" />
        </mesh>

        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[3, 4]} />
          <meshBasicMaterial map={texture} toneMapped={false} />
        </mesh>
      </group>
    </Float>
  )
}

// --- 🎬 SCENE ---
function Scene({ photoIndex, data, started, showSurprise }) {
  const skyRef = useRef()
  useFrame(() => { if (skyRef.current) skyRef.current.rotation.y += 0.0002 })

  return (
    <>
      <color attach="background" args={['#030303']} />
      <group ref={skyRef}>
        <Stars radius={100} depth={50} count={4000} factor={4} fade speed={1} />
        <Sparkles count={40} scale={50} size={1.5} color="white" opacity={0.4} />
      </group>

      <CosmicShower active={showSurprise} />

      <Suspense fallback={null}>
        <AnimatePresence mode="wait">
          <motion.group 
            key={photoIndex} 
            initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 1.1, opacity: 0 }} 
            transition={{ duration: 1.5 }}
          >
            <PhotoFrame url={data[photoIndex].url} />
          </motion.group>
        </AnimatePresence>
      </Suspense>

      <Environment preset="night" />
    </>
  )
}

// --- 📱 MAIN APP ---
export default function App() {
  const [started, setStarted] = useState(false)
  const [muted, setMuted] = useState(true)
  const [photoIndex, setPhotoIndex] = useState(0)
  const [isSecret, setIsSecret] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [showSurprise, setShowSurprise] = useState(false)
  const [passInput, setPassInput] = useState("")
  const audioRef = useRef(null)

  const activeData = isSecret ? secretData : galleryData

  useEffect(() => {
    if (started && !showPass) {
      const pInterval = setInterval(() => {
        setPhotoIndex((prev) => (prev + 1) % activeData.length)
      }, 10000)
      
      const sTimeout = setTimeout(() => {
        setShowSurprise(true)
      }, 10000) // 10 Detik

      return () => { clearInterval(pInterval); clearTimeout(sTimeout); }
    }
  }, [started, activeData.length, showPass])

  const introWords = [
    "Di antara jutaan bintang...",
    "Hanya satu yang paling terang.",
    "Dan bintang itu...",
    "Adalah dirimu."
  ];

  return (
    <div className="h-screen w-full bg-black text-white overflow-hidden select-none font-serif">
      <audio ref={audioRef} loop src="/musik.mp3" />

      <AnimatePresence>
        {!started && (
          <motion.div exit={{ opacity: 0 }} className="fixed inset-0 z-[1000] bg-black flex flex-col items-center justify-center p-6 text-center">
            <div className="max-w-xl space-y-6">
              {introWords.map((word, i) => (
                <motion.p
                  key={i}
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 2, duration: 1.5 }}
                  className="text-lg md:text-2xl italic font-light tracking-widest text-pink-200/60 drop-shadow-md"
                >
                  {word}
                </motion.p>
              ))}
              
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 8.5, duration: 2 }} className="pt-10">
                <h1 className="text-4xl md:text-7xl mb-12 italic font-light tracking-tighter text-white drop-shadow-lg">Rafika Dhea</h1>
                <button 
                  onClick={() => { setStarted(true); audioRef.current.play(); setMuted(false); }}
                  className="px-12 py-4 border border-white/20 text-[10px] uppercase tracking-[0.5em] active:bg-white active:text-black transition-colors"
                >
                  Buka Kenangan
                </button>
              </motion.div>
            </div>
            <motion.button initial={{ opacity: 0 }} animate={{ opacity: 0.5 }} transition={{ delay: 4 }} onClick={() => { setStarted(true); audioRef.current.play(); setMuted(false); }} className="absolute bottom-10 right-8 flex items-center gap-2 text-[10px] tracking-widest uppercase">
              Lewati <ArrowRight size={12} />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {started && (
        <>
          <div className="fixed top-6 right-6 z-50 flex flex-col gap-4">
            <button onClick={() => { setMuted(!muted); audioRef.current.muted = !muted; }} className="w-10 h-10 flex items-center justify-center bg-white/10 backdrop-blur-md rounded-full border border-white/10">
              {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
            <button onClick={() => setShowPass(true)} className="w-10 h-10 flex items-center justify-center bg-white/10 backdrop-blur-md rounded-full border border-white/10">
              {isSecret ? <Unlock size={16} className="text-yellow-500" /> : <Lock size={16} />}
            </button>
          </div>

          <Canvas shadows dpr={[1, 1.5]}>
            <Suspense fallback={null}>
              <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={40} />
              <Scene photoIndex={photoIndex} data={activeData} started={started} showSurprise={showSurprise} />
              
              <OrbitControls 
                enableDamping 
                dampingFactor={0.05} 
                minDistance={5} 
                maxDistance={25} 
              />
              
              <EffectComposer multisampling={0}>
                <Bloom luminanceThreshold={1} intensity={1.5} mipmapBlur />
                <Vignette darkness={0.8} />
              </EffectComposer>
            </Suspense>
          </Canvas>

          <div className="fixed bottom-16 left-0 w-full text-center px-6 pointer-events-none z-50">
            <AnimatePresence mode="wait">
              <motion.div key={photoIndex} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 1.5 }}>
                <p className="text-lg md:text-2xl font-light italic max-w-2xl mx-auto leading-relaxed drop-shadow-lg text-white/90">
                  "{activeData[photoIndex].quote}"
                </p>
                <div className="flex justify-center gap-2 mt-4">
                  {activeData.map((_, i) => (
                    <div key={i} className={`w-1.5 h-1.5 rounded-full transition-all duration-500 ${i === photoIndex ? 'bg-white scale-110' : 'bg-white/20'}`} />
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <motion.div 
            key={`prog-${photoIndex}`}
            initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 10, ease: "linear" }}
            className="fixed bottom-0 left-0 h-[1px] bg-white/30 z-50"
          />
        </>
      )}

      {/* PASSWORD MODAL */}
      <AnimatePresence>
        {showPass && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[2000] bg-black/95 backdrop-blur-xl flex items-center justify-center">
            <div className="flex flex-col items-center">
              <input 
                type="password" autoFocus value={passInput}
                onChange={(e) => setPassInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (passInput.toLowerCase() === "sayang" ? (setIsSecret(true), setShowPass(false), setPhotoIndex(0), setPassInput("")) : setPassInput(""))}
                className="bg-transparent border-b border-white/30 text-center text-xl outline-none focus:border-white transition-colors font-light tracking-[0.3em] pb-2 text-white" 
                placeholder="KODE"
              />
              <button onClick={() => setShowPass(false)} className="mt-8 text-[10px] tracking-widest opacity-60 uppercase">Kembali</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}