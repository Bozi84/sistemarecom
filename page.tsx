'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Megaphone, Pin, Send, Users, Package } from 'lucide-react';

export const instant = false;

export default function DashboardPage() {
  const [comunicados, setComunicados] = useState<any[]>([]);
  const [oficiais, setOficiais] = useState<any[]>([]);
  const [estoque, setEstoque] = useState<any[]>([]);

  // Campos do formulário de novo comunicado
  const [titulo, setTitulo] = useState('');
  const [conteudo, setConteudo] = useState('');
  const [autorId, setAutorId] = useState('');
  const [fixado, setFixado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function carregarDados() {
    const [resCom, resOfi, resEst] = await Promise.all([
      supabase
        .from('comunicados')
        .select('*, oficiais(nome_guerra, patente_militar)')
        .order('fixado', { ascending: false })
        .order('criado_em', { ascending: false }),
      supabase.from('oficiais').select('*').eq('ativo', true),
      supabase.from('estoque_itens').select('*').order('id'),
    ]);

    if (resCom.data) setComunicados(resCom.data);
    if (resOfi.data) {
      setOficiais(resOfi.data);
      if (resOfi.data.length > 0 && !autorId) setAutorId(resOfi.data[0].id);
    }
    if (resEst.data) setEstoque(resEst.data);
  }

  useEffect(() => {
    carregarDados();
  }, []);

  async function handlePublicar(e: React.FormEvent) {
    e.preventDefault();
    if (!titulo || !conteudo || !autorId) return alert('Preencha todos os campos e selecione o autor.');

    setEnviando(true);
    const autor = oficiais.find((o) => o.id === autorId);

    const res = await fetch('/api/comunicados', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        titulo,
        conteudo,
        autor_id: autorId,
        autor_nome: autor?.nome_guerra || 'Comando',
        autor_patente: autor?.patente_militar || '',
        fixado,
      }),
    });

    if (res.ok) {
      setTitulo('');
      setConteudo('');
      setFixado(false);
      carregarDados();
    } else {
      alert('Erro ao publicar comunicado.');
    }
    setEnviando(false);
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-white">Dashboard Operacional</h2>
        <p className="text-slate-400 text-sm">Visão geral da unidade e quadro de avisos oficial</p>
      </div>

      {/* Cards de Resumo Rápido */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 uppercase font-semibold">Efetivo Ativo</p>
            <p className="text-3xl font-bold text-white mt-1">{oficiais.length}</p>
          </div>
          <Users className="w-8 h-8 text-amber-500 opacity-80" />
        </div>

        {estoque.map((item) => (
          <div key={item.id} className="bg-slate-900 border border-slate-800 p-5 rounded-xl flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400 uppercase font-semibold">Estoque: {item.nome}</p>
              <p className="text-3xl font-bold text-white mt-1">{item.quantidade}</p>
            </div>
            <Package className="w-8 h-8 text-emerald-500 opacity-80" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Lista de Comunicados (2 colunas) */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-amber-500" />
            Comunicados Internos
          </h3>

          {comunicados.length === 0 ? (
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-8 text-center text-slate-400">
              Nenhum comunicado publicado ainda.
            </div>
          ) : (
            comunicados.map((com) => (
              <div
                key={com.id}
                className={`bg-slate-900 border rounded-xl p-5 space-y-2 ${
                  com.fixado ? 'border-amber-500/50' : 'border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {com.fixado && <Pin className="w-4 h-4 text-amber-500" />}
                    <h4 className="font-bold text-white text-lg">{com.titulo}</h4>
                  </div>
                  <span className="text-xs text-slate-400">
                    {new Date(com.criado_em).toLocaleDateString('pt-BR')}
                  </span>
                </div>
                <p className="text-slate-300 text-sm whitespace-pre-line">{com.conteudo}</p>
                <div className="pt-2 border-t border-slate-800/80 text-xs text-slate-400">
                  Publicado por:{' '}
                  <span className="text-amber-400 font-medium">
                    {com.oficiais?.patente_militar} {com.oficiais?.nome_guerra}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Formulário Novo Comunicado (1 coluna) */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 h-fit space-y-4">
          <h3 className="text-lg font-semibold text-white">Novo Comunicado</h3>
          <p className="text-xs text-slate-400">
            Ao publicar, o aviso aparecerá aqui e será enviado automaticamente para o Discord.
          </p>

          <form onSubmit={handlePublicar} className="space-y-3">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Autor da Publicação</label>
              <select
                value={autorId}
                onChange={(e) => setAutorId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white"
                required
              >
                <option value="">Selecione um oficial...</option>
                {oficiais.map((of) => (
                  <option key={of.id} value={of.id}>
                    [{of.passaporte}] {of.patente_militar} {of.nome_guerra} ({of.patente_interna})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Título</label>
              <input
                type="text"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ex: Reunião Geral da Unidade"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">Mensagem</label>
              <textarea
                rows={4}
                value={conteudo}
                onChange={(e) => setConteudo(e.target.value)}
                placeholder="Escreva os detalhes do comunicado..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white"
                required
              />
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={fixado}
                onChange={(e) => setFixado(e.target.checked)}
                className="rounded bg-slate-950 border-slate-700 text-amber-500"
              />
              Fixar no topo da Dashboard
            </label>

            <button
              type="submit"
              disabled={enviando || oficiais.length === 0}
              className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 font-semibold py-2.5 rounded-lg text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <Send className="w-4 h-4" />
              {enviando ? 'Publicando...' : 'Publicar & Enviar Discord'}
            </button>

            {oficiais.length === 0 && (
              <p className="text-xs text-amber-400">
                * Cadastre pelo menos 1 oficial na aba &quot;Efetivo &amp; Patentes&quot; primeiro.
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}