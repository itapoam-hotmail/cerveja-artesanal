import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Button } from "@/components/ui/button";
import { Plus, Beer, Loader2 } from 'lucide-react';
import StatsCards from '@/components/brewing/StatsCards';
import BatchCard from '@/components/brewing/BatchCard';
import NewBatchModal from '@/components/brewing/NewBatchModal';

export default function Dashboard() {
  const [showNewBatch, setShowNewBatch] = useState(false);
  const queryClient = useQueryClient();

  const { data: batches = [], isLoading } = useQuery({
    queryKey: ['batches'],
    queryFn: () => base44.entities.Batch.list('-created_date')
  });

  const createBatchMutation = useMutation({
    mutationFn: (data) => base44.entities.Batch.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['batches'] });
      setShowNewBatch(false);
    }
  });

  const activeBatches = batches.filter(b => b.status === 'em_andamento');
  const otherBatches = batches.filter(b => b.status !== 'em_andamento');

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-amber-50/30 to-stone-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold text-stone-800 flex items-center gap-3">
              <span className="text-4xl">🍺</span>
              Minha Cerveja
            </h1>
            <p className="text-stone-500 mt-1">Gerencie suas brassagens artesanais</p>
          </div>
          <Button 
            onClick={() => setShowNewBatch(true)}
            className="bg-amber-600 hover:bg-amber-700 shadow-lg shadow-amber-200"
          >
            <Plus className="w-5 h-5 mr-2" />
            Nova Brassagem
          </Button>
        </motion.div>

        {/* Stats */}
        <StatsCards batches={batches} />

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
          </div>
        ) : batches.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-amber-100 flex items-center justify-center">
              <Beer className="w-10 h-10 text-amber-600" />
            </div>
            <h3 className="text-xl font-semibold text-stone-700 mb-2">
              Nenhuma brassagem ainda
            </h3>
            <p className="text-stone-500 mb-6">
              Comece criando sua primeira brassagem artesanal!
            </p>
            <Button 
              onClick={() => setShowNewBatch(true)}
              className="bg-amber-600 hover:bg-amber-700"
            >
              <Plus className="w-5 h-5 mr-2" />
              Criar Primeira Brassagem
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-8 mt-8">
            {activeBatches.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold text-stone-700 mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                  Em Andamento ({activeBatches.length})
                </h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {activeBatches.map((batch, index) => (
                    <BatchCard key={batch.id} batch={batch} index={index} />
                  ))}
                </div>
              </section>
            )}

            {otherBatches.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold text-stone-700 mb-4">
                  Histórico ({otherBatches.length})
                </h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {otherBatches.map((batch, index) => (
                    <BatchCard key={batch.id} batch={batch} index={index} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        <NewBatchModal
          open={showNewBatch}
          onClose={() => setShowNewBatch(false)}
          onSubmit={(data) => createBatchMutation.mutate(data)}
          isLoading={createBatchMutation.isPending}
        />
      </div>
    </div>
  );
// run `node index.js` in the terminal

console.log(`Hello Node.js v${process.versions.node}!`);
