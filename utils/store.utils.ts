import {
  ChildItems,
  MergedDataByRoleInterface,
  MergedDataMap,
  TransformedDataInterface,
  TransformedItem,
} from '../components/Calender/AddEventForm/AddEventInterface';

function mergeDataByRole(data: MergedDataByRoleInterface) {
  const mergedData: MergedDataMap = {};
  data?.forEach((item: MergedDataByRoleInterface) => {
    if (!mergedData[item.value]) {
      // If the role has not been encountered before, create a new entry in the result
      mergedData[item.value] = { ...item, children: [] };
    }
    // Merge the children arrays
    mergedData[item.value].children = mergedData[item.value].children.concat(
      item.children,
    );
  });

  // Convert the result back to an array
  return Object.values(mergedData);
}

const toCamelCase = (str: string) =>
  // eslint-disable-next-line implicit-arrow-linebreak
  str
    .toLowerCase()
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');

function transformData(data: TransformedDataInterface) {
  return mergeDataByRole(
    data?.users?.map((item: TransformedItem) => {
      const children = item.data.map((child: ChildItems) => ({
        value: child.id,
        key: String(child.id),
        title: `${child[toCamelCase(item.role)]?.firstName} ${
          child[toCamelCase(item.role)]?.lastName
        } (${child?.username}) `,
      }));

      return {
        value: item.role.toLowerCase(),
        title:
          `${item.role.charAt(0) + item.role.slice(1).toLowerCase()}` === 'Hr'
            ? `${item.role.charAt(0) + item.role.slice(1).toLowerCase()}`
            : `${item.role.charAt(0) + item.role.slice(1).toLowerCase()}s`,
        selectable: false,
        children,
      };
    }),
  );
}

export default transformData;
