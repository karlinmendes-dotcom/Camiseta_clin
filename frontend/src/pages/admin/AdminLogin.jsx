import { Link, useNavigate } from 'react-router-dom';
import { Shield, ArrowLeft, Cpu } from 'lucide-react';

/**
 * Demo mode: the site is a portfolio/demo — every area is open to anyone,
 * including the admin console. No login is required; this page simply
 * explains that and links straight into the dashboard.
 */
const AdminLogin = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-black flex items-center justify-center relative overflow-hidden px-4">

      {/* --- BACKGROUND LAYERS --- */}
      <div className="absolute inset-0 z-0 bg-[linear-gradient(to_right,#083344_1px,transparent_1px),linear-gradient(to_bottom,#083344_1px,transparent_1px)] bg-[size:32px_32px] opacity-20 pointer-events-none"></div>
      <div className="absolute inset-0 bg-radial-gradient(circle, transparent 20%, black 100%) pointer-events-none z-0"></div>

      {/* --- MAIN CONTENT --- */}
      <div className="w-full max-w-md relative z-10">

        <div className="bg-black/80 backdrop-blur-xl border border-cyan-900/30 p-8 sm:p-12 relative overflow-hidden shadow-[0_0_50px_-12px_rgba(6,182,212,0.1)]">

          {/* Header */}
          <div className="mb-10 relative">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-2 h-2 bg-emerald-500 animate-pulse shadow-[0_0_10px_#10b981]"></div>
              <span className="font-mono text-[10px] text-emerald-500 uppercase tracking-widest">Acesso_Liberado // Modo_Demo</span>
            </div>
            <h1 className="text-4xl font-black text-white uppercase tracking-tighter flex items-center gap-3">
              Portal
              <br />Admin
              <Shield className="w-8 h-8 text-emerald-700 stroke-[1.5]" />
            </h1>
          </div>

          <p className="text-zinc-400 text-sm font-mono leading-relaxed mb-8">
            Este é um site de <span className="text-white">demonstração / portfólio</span>:
            todo o acesso é livre e aberto a qualquer pessoa. Nenhum login é
            necessário para gerenciar produtos, pedidos e usuários.
          </p>

          <button
            onClick={() => navigate('/admin/dashboard')}
            className="w-full bg-emerald-500/10 border border-emerald-700 text-emerald-400 py-4 font-bold uppercase tracking-widest hover:bg-emerald-500 hover:text-black transition-all duration-300 flex items-center justify-center gap-3 group"
          >
            Acessar o Painel <Cpu className="w-4 h-4 group-hover:rotate-90 transition-transform" />
          </button>

          {/* Setup Note */}
          <div className="mt-8 border-t border-dashed border-cyan-900/30 pt-6">
            <p className="text-[10px] font-mono text-cyan-900 uppercase mb-2 tracking-widest">// MODO_DEMONSTRACAO</p>
            <p className="text-[10px] font-mono text-zinc-600 leading-relaxed">
              Visitantes compartilham um usuário demo com permissão de admin. O cadastro e o
              login continuam disponíveis para quem quiser criar a própria conta.
            </p>
          </div>

          {/* Back Link */}
          <div className="mt-6 text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-[10px] font-mono text-zinc-600 hover:text-white transition-colors uppercase tracking-wider"
            >
              <ArrowLeft className="w-3 h-3" />
              Voltar ao Início
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
