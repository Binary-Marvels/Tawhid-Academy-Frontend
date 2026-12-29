//resolve
export default function getCreatedBy(cardData: any): string {
  const user = cardData?.Slot?.History?.[0]?.User;
  if (!user) return '—';

  if (user.Admin) return `${user.Admin.firstName} ${user.Admin.lastName}`;
  if (user.Agent) return `${user.Agent.firstName} ${user.Agent.lastName}`;
  if (user.Hr) return `${user.Hr.firstName} ${user.Hr.lastName}`;
  if (user.MainScheduler) return `${user.MainScheduler.firstName} ${user.MainScheduler.lastName}`;
  if (user.Scheduler) return `${user.Scheduler.firstName} ${user.Scheduler.lastName}`;

  return '—';
}
