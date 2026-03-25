import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Plus, Trash2, Edit2, Users } from "lucide-react";

export default function Family() {
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    monthlyIncome: "",
  });

  // Queries
  const { data: familyMembers = [], refetch } = trpc.family.list.useQuery();

  // Mutations
  const addMemberMutation = trpc.family.add.useMutation({
    onSuccess: () => {
      toast.success("Membro adicionado com sucesso!");
      refetch();
      resetForm();
      setOpen(false);
    },
    onError: (error) => {
      toast.error(`Erro ao adicionar membro: ${error.message}`);
    },
  });

  const updateMemberMutation = trpc.family.update.useMutation({
    onSuccess: () => {
      toast.success("Membro atualizado com sucesso!");
      refetch();
      resetForm();
      setOpen(false);
    },
    onError: (error) => {
      toast.error(`Erro ao atualizar membro: ${error.message}`);
    },
  });

  const deleteMemberMutation = trpc.family.delete.useMutation({
    onSuccess: () => {
      toast.success("Membro removido com sucesso!");
      refetch();
    },
    onError: (error) => {
      toast.error(`Erro ao remover membro: ${error.message}`);
    },
  });

  const resetForm = () => {
    setFormData({
      name: "",
      monthlyIncome: "",
    });
    setEditingId(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name) {
      toast.error("Preencha o nome do membro");
      return;
    }

    const data = {
      name: formData.name,
      monthlyIncome: parseFloat(formData.monthlyIncome) || 0,
    };

    if (editingId) {
      updateMemberMutation.mutate({ id: editingId, ...data });
    } else {
      addMemberMutation.mutate(data);
    }
  };

  const handleEdit = (member: any) => {
    setFormData({
      name: member.name,
      monthlyIncome: (typeof member.monthlyIncome === "string" ? parseFloat(member.monthlyIncome) : member.monthlyIncome).toString(),
    });
    setEditingId(member.id);
    setOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Tem certeza que deseja remover este membro?")) {
      deleteMemberMutation.mutate({ id });
    }
  };

  // Calculate total income
  const totalIncome = familyMembers.reduce((sum, member) => {
    const income = typeof member.monthlyIncome === "string" ? parseFloat(member.monthlyIncome) : member.monthlyIncome;
    return sum + (income || 0);
  }, 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Configuração Familiar</h1>
          <p className="text-muted-foreground mt-1">Gerencie os membros da sua família</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => resetForm()} className="gap-2">
              <Plus className="h-4 w-4" />
              Novo Membro
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingId ? "Editar Membro" : "Novo Membro"}</DialogTitle>
              <DialogDescription>
                Adicione ou atualize informações de um membro da família
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Nome *</Label>
                <Input
                  id="name"
                  placeholder="Nome do membro"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div>
                <Label htmlFor="monthlyIncome">Renda Mensal (R$)</Label>
                <Input
                  id="monthlyIncome"
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={formData.monthlyIncome}
                  onChange={(e) => setFormData({ ...formData, monthlyIncome: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={addMemberMutation.isPending || updateMemberMutation.isPending}>
                  {editingId ? "Atualizar" : "Adicionar"} Membro
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total de Membros</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{familyMembers.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Pessoas na família</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Renda Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              R$ {totalIncome.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Renda mensal combinada</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Renda Média</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              R$ {(familyMembers.length > 0 ? totalIncome / familyMembers.length : 0).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Por membro</p>
          </CardContent>
        </Card>
      </div>

      {/* Family Members Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Membros da Família
          </CardTitle>
          <CardDescription>Gerencie os membros e suas informações</CardDescription>
        </CardHeader>
        <CardContent>
          {familyMembers.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Renda Mensal</TableHead>
                    <TableHead>Percentual da Renda Total</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {familyMembers.map((member: any) => {
                    const income = typeof member.monthlyIncome === "string" ? parseFloat(member.monthlyIncome) : member.monthlyIncome;
                    const percentage = totalIncome > 0 ? ((income || 0) / totalIncome) * 100 : 0;
                    return (
                      <TableRow key={member.id}>
                        <TableCell className="font-medium">{member.name}</TableCell>
                        <TableCell>
                          R$ {(income || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell>{percentage.toFixed(1)}%</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEdit(member)}
                              className="gap-1"
                            >
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDelete(member.id)}
                              className="gap-1"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              Nenhum membro registrado. Comece adicionando um novo membro!
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
