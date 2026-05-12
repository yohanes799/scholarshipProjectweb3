use anchor_lang::prelude::*;
use anchor_spl::token::{self, Token, TokenAccount, Transfer};
use std::str::FromStr;

// Ganti dengan Program ID Anda setelah melakukan build atau deploy
declare_id!("11111111111111111111111111111111");

// Ganti dengan Public Key Admin yang sebenarnya
const ADMIN_PUBKEY: &str = "AdminPubKey11111111111111111111111111111111";

#[program]
pub mod sol_edu {
    use super::*;

    pub fn initialize_student(
        ctx: Context<InitializeStudent>,
        student_pubkey: Pubkey,
        category: u8,
        amount: u64,
        is_verified: bool,
    ) -> Result<()> {
        // Kontrol Akses: Memastikan yang menandatangani transaksi (signer) adalah Admin
        let admin_key = Pubkey::from_str(ADMIN_PUBKEY).unwrap();
        require!(ctx.accounts.admin.key() == admin_key, ErrorCode::Unauthorized);

        // Menyimpan data ke akun PDA siswa
        let student_profile = &mut ctx.accounts.student_profile;
        student_profile.student_pubkey = student_pubkey;
        student_profile.category = category;
        student_profile.amount = amount;
        student_profile.is_verified = is_verified;

        Ok(())
    }

    pub fn claim_scholarship(ctx: Context<ClaimScholarship>) -> Result<()> {
        let student_profile = &mut ctx.accounts.student_profile;
        let amount_to_claim = student_profile.amount;

        // 1. Validasi: Pastikan status is_verified adalah true
        require!(student_profile.is_verified, ErrorCode::UnverifiedStudent);

        // 2. Validasi: Pastikan jumlah klaim lebih dari nol
        require!(amount_to_claim > 0, ErrorCode::ZeroClaimAmount);

        // 3. State Reset: Mengatur saldo siswa ke nol SEBELUM melakukan transfer (Pola Checks-Effects-Interactions)
        // Hal ini sangat penting untuk mencegah kerentanan Reentrancy dan serangan Double Claiming.
        student_profile.amount = 0;

        // Penjelasan Keamanan Vault PDA:
        // Vault menggunakan PDA (Program Derived Address) dengan seed [b"vault"].
        // PDA ini bersifat deterministik namun secara matematis dipaksa "keluar" (off-curve) dari kurva eliptik ed25519.
        // Artinya, akun PDA Vault ini TIDAK MEMILIKI private key sama sekali.
        // Tidak ada seorang pun (bahkan pembuat program) yang dapat membajak atau mentransfer dana secara manual.
        // Program ini bertindak sebagai satu-satunya entitas yang berkuasa dengan menyertakan 'bump seed' saat melakukan
        // CPI (Cross-Program Invocation) ke SPL Token Program. SPL Token Program akan memverifikasi kombinasi seed + bump
        // dan menganggap instruksi ini ditandatangani secara sah oleh PDA Vault, sehingga dana dapat berpindah secara aman.
        
        let bump = ctx.bumps.vault;
        let seeds = &[b"vault".as_ref(), &[bump]];
        let signer = &[&seeds[..]];

        // Menyiapkan context untuk memanggil fungsi transfer SPL Token
        let cpi_accounts = Transfer {
            from: ctx.accounts.vault.to_account_info(),
            to: ctx.accounts.student_token_account.to_account_info(),
            authority: ctx.accounts.vault.to_account_info(), // Otoritas dari vault adalah PDA Vault itu sendiri
        };
        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new_with_signer(cpi_program, cpi_accounts, signer);

        // Melakukan transfer SPL Token secara on-chain
        token::transfer(cpi_ctx, amount_to_claim)?;

        Ok(())
    }
}

#[derive(Accounts)]
#[instruction(student_pubkey: Pubkey)]
pub struct InitializeStudent<'info> {
    #[account(
        init,
        payer = admin,
        space = 8 + StudentProfile::INIT_SPACE, 
        seeds = [b"scholarship", student_pubkey.as_ref()],
        bump
    )]
    pub student_profile: Account<'info, StudentProfile>,
    
    #[account(mut)]
    pub admin: Signer<'info>,
    
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct ClaimScholarship<'info> {
    // Memuat profil PDA Siswa. 
    // Seed menggunakan Pubkey dari Signer (Siswa), memastikan bahwa hanya dompet siswa yang bersangkutan
    // yang dapat memuat dan mengklaim profil beasiswa mereka sendiri.
    #[account(
        mut,
        seeds = [b"scholarship", student.key().as_ref()],
        bump
    )]
    pub student_profile: Account<'info, StudentProfile>,

    // Akun Token dari Vault (PDA). Di sinilah dana beasiswa SPL Token disimpan.
    #[account(
        mut,
        seeds = [b"vault"],
        bump
    )]
    pub vault: Account<'info, TokenAccount>,

    // Akun token tujuan milik siswa untuk menerima SPL Token (contoh: USDC)
    #[account(mut)]
    pub student_token_account: Account<'info, TokenAccount>,

    // Siswa yang menandatangani transaksi untuk melakukan klaim
    #[account(mut)]
    pub student: Signer<'info>,

    pub token_program: Program<'info, Token>,
}

#[account]
#[derive(InitSpace)]
pub struct StudentProfile {
    pub student_pubkey: Pubkey, // 32 bytes
    pub category: u8,           // 1 byte
    pub amount: u64,            // 8 bytes
    pub is_verified: bool,      // 1 byte
}

#[error_code]
pub enum ErrorCode {
    #[msg("Akses Ditolak: Hanya Admin yang dapat mendaftarkan siswa.")]
    Unauthorized,
    #[msg("Klaim Ditolak: Profil siswa belum diverifikasi.")]
    UnverifiedStudent,
    #[msg("Klaim Ditolak: Jumlah beasiswa untuk diklaim adalah nol.")]
    ZeroClaimAmount,
}
