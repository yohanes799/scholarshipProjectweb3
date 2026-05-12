import { useState, useEffect, useCallback } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { Program, AnchorProvider, setProvider } from '@coral-xyz/anchor';
import { PublicKey } from '@solana/web3.js';
import { getAssociatedTokenAddress, TOKEN_PROGRAM_ID } from '@solana/spl-token';
import toast from 'react-hot-toast';

// Ganti dengan Program ID Anda
const PROGRAM_ID = new PublicKey("11111111111111111111111111111111");

// Ganti dengan Token Mint yang digunakan (Contoh: USDC Devnet)
const SCHOLARSHIP_MINT = new PublicKey("4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU");

// Minimal IDL untuk menginstruksikan Anchor RPC
const IDL: any = {
  version: "0.1.0",
  name: "sol_edu",
  instructions: [
    {
      name: "claimScholarship",
      accounts: [
        { name: "studentProfile", isMut: true, isSigner: false },
        { name: "vault", isMut: true, isSigner: false },
        { name: "studentTokenAccount", isMut: true, isSigner: false },
        { name: "student", isMut: true, isSigner: true },
        { name: "tokenProgram", isMut: false, isSigner: false },
      ],
      args: [],
    },
  ],
  accounts: [
    {
      name: "studentProfile",
      type: {
        kind: "struct",
        fields: [
          { name: "studentPubkey", type: "publicKey" },
          { name: "category", type: "u8" },
          { name: "amount", type: "u64" },
          { name: "isVerified", type: "bool" },
        ],
      },
    },
  ],
  errors: [
    { code: 6000, name: "Unauthorized", msg: "Akses Ditolak: Hanya Admin yang dapat mendaftarkan siswa." },
    { code: 6001, name: "UnverifiedStudent", msg: "Klaim Ditolak: Profil siswa belum diverifikasi." },
    { code: 6002, name: "ZeroClaimAmount", msg: "Klaim Ditolak: Jumlah beasiswa untuk diklaim adalah nol." },
  ],
};

export const useScholarship = () => {
  const { connection } = useConnection();
  const wallet = useWallet();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);

  // Helper function untuk mendapatkan instance Anchor Program
  const getProgram = useCallback(() => {
    if (!wallet.publicKey) return null;
    // Menginisialisasi Provider Anchor (koneksi dan wallet)
    const provider = new AnchorProvider(connection, wallet as any, {
      preflightCommitment: "confirmed",
    });
    setProvider(provider);
    // Tambahkan address ke IDL agar Anchor versi terbaru bisa mendeteksinya
    IDL.address = PROGRAM_ID.toBase58();
    return new Program(IDL, provider) as any;
  }, [connection, wallet]);

  // Fungsi untuk menarik data dari PDA secara otomatis
  const fetchStudentProfile = useCallback(async () => {
    if (!wallet.publicKey) {
      setProfile(null);
      return;
    }

    try {
      setLoading(true);
      const program = getProgram();
      if (!program) return;

      // Mencari alamat PDA secara sinkron berdasarkan Pubkey Siswa
      const [studentProfilePda] = PublicKey.findProgramAddressSync(
        [Buffer.from("scholarship"), wallet.publicKey.toBuffer()],
        PROGRAM_ID
      );

      // Menarik (fetch) data account dari blockchain Solana
      const accountData = await program.account.studentProfile.fetch(studentProfilePda);
      setProfile(accountData);
    } catch (err: any) {
      // Handle jika akun belum diinisialisasi
      console.log("Profil belum ditemukan atau belum diinisialisasi oleh admin.");
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, [wallet.publicKey, getProgram]);

  // Pantau secara otomatis setiap kali dompet terkoneksi/berubah
  useEffect(() => {
    if (wallet.connected) {
      fetchStudentProfile();
    } else {
      setProfile(null);
    }
  }, [wallet.connected, fetchStudentProfile]);

  // Fungsi untuk memicu transaksi klaim
  const executeClaim = async () => {
    if (!wallet.publicKey || !wallet.signTransaction) {
      toast.error("Silakan hubungkan dompet terlebih dahulu.");
      return;
    }

    const program = getProgram();
    if (!program) return;

    // Munculkan notifikasi Pending awal
    const toastId = toast.loading("Meminta persetujuan klaim... (Pending)");

    try {
      // 1. Menentukan PDA Profile dan Vault
      const [studentProfilePda] = PublicKey.findProgramAddressSync(
        [Buffer.from("scholarship"), wallet.publicKey.toBuffer()],
        PROGRAM_ID
      );

      const [vaultPda] = PublicKey.findProgramAddressSync(
        [Buffer.from("vault")],
        PROGRAM_ID
      );

      // 2. Mendapatkan akun Token SPL (ATA - Associated Token Account) milik siswa
      const studentTokenAccount = await getAssociatedTokenAddress(
        SCHOLARSHIP_MINT,
        wallet.publicKey
      );

      // 3. Merakit (build) transaksi klaim
      const tx = await program.methods
        .claimScholarship()
        .accounts({
          studentProfile: studentProfilePda,
          vault: vaultPda,
          studentTokenAccount: studentTokenAccount,
          student: wallet.publicKey,
          tokenProgram: TOKEN_PROGRAM_ID,
        })
        .transaction();

      const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash('confirmed');
      tx.recentBlockhash = blockhash;
      tx.feePayer = wallet.publicKey;

      // 4. Meminta pengguna menandatangani transaksi (Sign)
      const signedTx = await wallet.signTransaction(tx);
      
      // 5. Mengirimkan transaksi mentah (Raw) ke RPC
      const txId = await connection.sendRawTransaction(signedTx.serialize());

      // Update notifikasi pending bahwa transaksi sedang dalam perjalanan di jaringan
      toast.loading(
        `Transaksi terkirim. Memantau konfirmasi block...`, 
        { id: toastId }
      );

      // 6. Memantau konfirmasi secara real-time dari RPC
      const confirmation = await connection.confirmTransaction({
        signature: txId,
        blockhash,
        lastValidBlockHeight,
      }, 'confirmed');

      if (confirmation.value.err) {
        throw new Error("Transaksi gagal dieksekusi di tingkat jaringan.");
      }

      // Link aktif ke Solscan
      const solscanLink = `https://solscan.io/tx/${txId}?cluster=devnet`;
      
      // 7. Tampilkan Toast Success jika block divalidasi
      toast.success(
        `Klaim Berhasil! Cek Solscan: ${solscanLink}`,
        { id: toastId, duration: 6000 }
      );

      // 8. Segarkan (Refresh) data profil siswa (sekarang saldonya harus 0)
      await fetchStudentProfile();

    } catch (error: any) {
      console.error("Klaim gagal:", error);
      // Tampilkan Toast Error jika ada exception (misal user reject atau program error)
      let errMsg = "Terjadi kesalahan yang tidak dikenal.";
      if (error.message) {
        errMsg = error.message;
      }
      toast.error(`Klaim Gagal: ${errMsg}`, { id: toastId, duration: 5000 });
    }
  };

  return {
    profile,
    loading,
    fetchStudentProfile,
    executeClaim
  };
};
