import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Trash2, CheckCircle2, AlertCircle, TrendingUp } from "lucide-react";

export default function Notifications() {
  const { data: notifications = [], refetch } = trpc.notifications.list.useQuery();

  const markAsReadMutation = trpc.notifications.markAsRead.useMutation({
    onSuccess: () => {
      refetch();
    },
    onError: (error) => {
      toast.error(`Erro ao marcar notificação: ${error.message}`);
    },
  });

  const deleteNotificationMutation = trpc.notifications.delete.useMutation({
    onSuccess: () => {
      toast.success("Notificação removida!");
      refetch();
    },
    onError: (error) => {
      toast.error(`Erro ao remover notificação: ${error.message}`);
    },
  });

  const handleMarkAsRead = (id: number) => {
    markAsReadMutation.mutate({ id });
  };

  const handleDelete = (id: number) => {
    deleteNotificationMutation.mutate({ id });
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "ending_soon":
        return <AlertCircle className="h-5 w-5 text-orange-500" />;
      case "purchase_time":
        return <CheckCircle2 className="h-5 w-5 text-blue-500" />;
      case "price_increase":
        return <TrendingUp className="h-5 w-5 text-red-500" />;
      default:
        return <AlertCircle className="h-5 w-5" />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case "ending_soon":
        return "border-orange-200 bg-orange-50";
      case "purchase_time":
        return "border-blue-200 bg-blue-50";
      case "price_increase":
        return "border-red-200 bg-red-50";
      default:
        return "border-gray-200 bg-gray-50";
    }
  };

  const unreadNotifications = notifications.filter((n) => !n.read);
  const readNotifications = notifications.filter((n) => n.read);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Notificações</h1>
        <p className="text-muted-foreground mt-1">Acompanhe alertas sobre seus produtos</p>
      </div>

      {/* Unread Notifications */}
      {unreadNotifications.length > 0 && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle>Notificações Não Lidas ({unreadNotifications.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {unreadNotifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`border rounded-lg p-4 flex items-start justify-between ${getNotificationColor(notif.type)}`}
                >
                  <div className="flex gap-3 flex-1">
                    <div className="mt-1">{getNotificationIcon(notif.type)}</div>
                    <div className="flex-1">
                      <p className="font-semibold text-sm">{notif.productType}</p>
                      <p className="text-sm mt-1">{notif.message}</p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {new Date(notif.createdAt).toLocaleString("pt-BR")}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleMarkAsRead(notif.id)}
                      disabled={markAsReadMutation.isPending}
                    >
                      Marcar como lida
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(notif.id)}
                      disabled={deleteNotificationMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Read Notifications */}
      {readNotifications.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Notificações Anteriores ({readNotifications.length})</CardTitle>
            <CardDescription>Histórico de notificações lidas</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {readNotifications.map((notif) => (
                <div
                  key={notif.id}
                  className="border rounded-lg p-4 flex items-start justify-between opacity-60 hover:opacity-100 transition-opacity"
                >
                  <div className="flex gap-3 flex-1">
                    <div className="mt-1">{getNotificationIcon(notif.type)}</div>
                    <div className="flex-1">
                      <p className="font-semibold text-sm">{notif.productType}</p>
                      <p className="text-sm mt-1">{notif.message}</p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {new Date(notif.createdAt).toLocaleString("pt-BR")}
                      </p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDelete(notif.id)}
                    disabled={deleteNotificationMutation.isPending}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {notifications.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12 text-muted-foreground">
              <AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium">Nenhuma notificação</p>
              <p className="text-sm mt-1">Você está em dia com seus produtos!</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
