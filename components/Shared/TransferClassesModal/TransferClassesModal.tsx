/* eslint-disable consistent-return */
/* eslint-disable array-callback-return */
import React, { useEffect, useState } from 'react';
import {
 Button, Form, Image, Input, Modal, Select, message,
} from 'antd';
import { useInfiniteQuery, useMutation, useQueryClient } from 'react-query';
import { useRouter } from 'next/router';
import dayjs from 'dayjs';
import moment from 'moment-timezone';
import { CloseOutlined } from '@ant-design/icons';
import { getSlotsbyTeacherId } from '../../../services/viewProfile';
import { transferSlots } from '../../../services/transferSlots';
import TransferClassesTable from './TransferClassesTable/TransferClassesTable';
import { getStudentsByTeacherId } from '../../../services/students';
import useDebounce from '../../../utils/debounce';
import { mergeDateWithTimezone } from '../../../utils/transferSlot';

const { TextArea } = Input;
interface DataType {
  key: React.Key;
  slotId: number;
  studentId: number;
  studentName: string;
  time: string;
  availableTeachers: any[];
  selectedTeacherId?: number;
  selectedDate?: string;
}
function TransferClassesModal({
  isModalOpen,
  setIsModalOpen,
  teacherId,
  teacherRole,
  reason,
}: {
  reason?: string;
  isModalOpen: boolean;
  teacherId?: any;
  teacherRole?: any;
  setIsModalOpen: (value: boolean) => void;
}) {
  const router = useRouter();
  const {
    userId,
    userRole: role,
  }: {
    userId?: number;
    userRole?: string;
  } = router.query;
  const userRole = role || teacherRole;
  const [take, setTake] = useState(10);
  const [skip, setSkip] = useState(0);
  const [pageSize, setPageSize] = useState<number>(10);
  const [slots, setSlots] = useState<DataType[]>([]);
  const [modalKey, setModalKey] = useState(null);
  const [selectedStudent, setSelectedStudent] = useState<number | null>(null);
  const [searchString, setSearchString] = useState<string>('');
  const debouncedSearchTerm = useDebounce(searchString, 300);
  const [endDate, setEndDate] = useState<any>();
  const [reasonInput, setReasonInput] = useState('');
  const [form] = Form.useForm();
  const [reasonForm] = Form.useForm();
  const [selectStudentForm] = Form.useForm();

  const {
    data: slotsData,
    isLoading: slotsLoading,
    isRefetching,
    refetch,
  } = useInfiniteQuery(
    [
      'getSlots',
      userId || teacherId,
      selectedStudent,
      skip,
      pageSize,
      isModalOpen,
    ],
    () => getSlotsbyTeacherId({
        teacherId: userId || teacherId,
        todayDate: dayjs().startOf('day').toISOString(),
        studentId: selectedStudent,
        skip,
        take,
      }),
    {
      enabled: !!(userId || teacherId) && userRole === 'TEACHER' && isModalOpen,
      // keepPreviousData: true,
      getNextPageParam: (lastPage) => lastPage.nextFrom,
    },
  );

  // console.log('slotsData--->', slotsData);

  const flattedSlotData = slotsData?.pages[0]?.getSlots.filter((val: any) => {
    const todayDate = val?.timezone && moment().startOf('day').tz(val?.timezone);
    const rRuleEndDate = val?.rRuleEnd
      ? val?.timezone && moment(val?.rRuleEnd).tz(val?.timezone)
      : null;
    const isAfterRruleEnd = rRuleEndDate
      ? todayDate && rRuleEndDate.isAfter(todayDate)
      : true;
    if (isAfterRruleEnd) {
      return val;
    }
  });

  // console.log('flattedSlotData', flattedSlotData);

  const handlePagenation = (page: number, pagesize: number) => {
    setSkip(take * (page - 1));
    if (pagesize) {
      setTake(pagesize || 10);
      setPageSize(pagesize);
    } else {
      setTake(pagesize * page || 10);
    }
  };

  const {
    data: StudentData,
    isLoading: StudentLoading,
    isRefetching: StudentIsRefetching,
    hasNextPage,
    fetchNextPage,
  } = useInfiniteQuery(
    ['getStudents', userId || teacherId, debouncedSearchTerm],
    ({ pageParam = 0 }) => getStudentsByTeacherId({
        userId: userId || teacherId,
        search: debouncedSearchTerm,
        take: 10,
        skip: pageParam,
      }),
    {
      keepPreviousData: true,
      getNextPageParam: (lastPage) => lastPage.nextFrom,
    },
  );

  const flattedStudentData = StudentData?.pages
    .map((val: any) => val?.students)
    .flat();

  // Handle modal close
  const handleCancel = () => {
    Modal.confirm({
      centered: true,
      title: 'Are you sure you want to close?',
      content: 'If you close the modal, your changes will be lost.',
      onOk: () => {
        setIsModalOpen(false);
        // setSlots([]);
        setSelectedStudent(null);
        selectStudentForm.resetFields();
      },
      onCancel: () => {
        // User canceled, do nothing
      },

      okButtonProps: {
        type: 'primary',
        style: {
          backgroundColor: '#F1AB16',
          color: '#FFFFFF',
        },
      },

      cancelButtonProps: {
        type: 'default',
        style: {
          borderColor: '#F1AB16',
          color: '#F1AB16',
        },
      },
    });
  };

  // console.log("slots", slots);

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);

  const { mutate, isLoading } = useMutation(
    (data: any) => transferSlots({ data, reasonInput }),
    {
      onSuccess: () => {
        refetch();
        message.success({
          content: 'Slot Transferred successfully!',
          style: {
            marginTop: '55px',
          },
        });
        form.resetFields();
        reasonForm.resetFields();
      },
      onError: (err: any) => {
        message.error({
          content: err?.response?.data?.message,
          style: {
            width: 600,
            margin: 'auto',
            textAlign: 'center',
            marginTop: '55px',
          },
        });
      },
    },
  );

  const onChange = (val: any) => {
    setReasonInput(val);
  };
  // Handle modal confirm adde
  const handleOk = () => {
    let tableDataSelected = true;
    if (reason) {
      tableDataSelected = slots.every((slot: any) => {
        if (slots?.length !== slotsData?.pages[0]?.count) {
          return false;
        }
        if (!slot.selectedTeacherId) {
          return false;
        }
        if (
          slot.selectedTeacherId === undefined
          || slot.selectedTeacherId === null
        ) {
          return false;
        }
        return true;
      });
    } else {
      tableDataSelected = selectedRowKeys.some((rowKey) => {
        const slot = slots.find((da: any) => da.key === rowKey);
        if (!slot) {
          return false;
        }
        if (!slot.selectedTeacherId) {
          return false;
        }
        if (
          slot.selectedTeacherId === null
          || slot.selectedTeacherId === undefined
        ) {
          return false;
        }
        if (!slot.selectedDate) {
          return false;
        }
        if (slot.selectedDate === null || slot.selectedDate === undefined) {
          return false;
        }
        return true;
      });
    }
    // error message  show
    if (!tableDataSelected) {
      if (reason) {
        message.error('Select all Classes  "To Teacher"  fields');
      } else {
        message.error('Selected Row fill the Input Fields');
      }
    } else {
      let selectedData: any[] = [];
      if (reason) {
        selectedData = slots.map((slot: any) => {
          const transferFrom = moment(slot.selectedDate)
            .tz(slot.timezone)
            .startOf('day')
            .utc()
            .format();
          const addTimeStart = mergeDateWithTimezone({
            addDate: slot?.selectedDate,
            time: slot?.startTime,
            timezone: slot?.timezone,
          });
          const addTimeEnd = mergeDateWithTimezone({
            time: slot?.endTime,
            addDate: slot?.selectedDate,
            timezone: slot?.timezone,
          });
          return {
            slotId: slot?.slotId,
            toTeacher: slot?.selectedTeacherId,
            rRuleEnd: transferFrom,
            addTimeStart,
            addTimeEnd,
            linkedSlots: slot?.linkedSlots,
            slotTimeStart: slot?.timeStartInMin,
            slotTimeEnd: slot?.timeEndInMin,
            timezone: slot?.timezone,
            repeat: slot?.repeat,
          };
        });
      } else {
        selectedData = slots
          .filter((slot: any) => selectedRowKeys.includes(slot?.key))
          .map((slot: any) => {
            const transferFrom = moment(slot.selectedDate)
              .tz(slot.timezone)
              .startOf('day')
              .utc()
              .format();
            const addTimeStart = mergeDateWithTimezone({
              addDate: slot?.selectedDate,
              time: slot?.startTime,
              timezone: slot?.timezone,
            });
            const addTimeEnd = mergeDateWithTimezone({
              time: slot?.endTime,
              addDate: slot?.selectedDate,
              timezone: slot?.timezone,
            });

            return {
              slotId: slot?.slotId,
              toTeacher: slot?.selectedTeacherId,
              rRuleEnd: transferFrom,
              addTimeStart,
              addTimeEnd,
              linkedSlots: slot?.linkedSlots,
              slotTimeStart: slot?.timeStartInMin,
              slotTimeEnd: slot?.timeEndInMin,
              timezone: slot?.timezone,
              repeat: slot?.repeat,
            };
          });
      }

      if (selectedData?.length > 0) {
        Modal.confirm({
          centered: true,
          okText: 'Transfer',
          title: 'Reason to transfer',
          content: (
            <Form
              form={reasonForm}
              layout="vertical"
              name="transfer_reason_form"
            >
              <Form.Item
                name="reasonInput"
                label="Reason"
                rules={[
                  { required: true, message: 'Please input your reason!' },
                ]}
              >
                <TextArea
                  style={{ width: '100%', height: '200px' }}
                  placeholder="Reason"
                  onChange={(e: any) => onChange(e?.target?.value)}
                />
              </Form.Item>
            </Form>
          ),
          onOk: () => {
            mutate(selectedData);
            setSelectedRowKeys([]);
            setEndDate(null);
            // setReasonInput(reasonForm.getFieldValue('reasonInput'));
          },
          onCancel: () => {
            reasonForm.resetFields();
          },

          okButtonProps: {
            type: 'primary',
            style: {
              backgroundColor: '#F1AB16',
              color: '#FFFFFF',
            },
          },

          cancelButtonProps: {
            type: 'default',
            style: {
              borderColor: '#F1AB16',
              color: '#F1AB16',
            },
          },
        });
      }
    }
  };

  useEffect(() => {
    if (isModalOpen) {
      setModalKey((prevKey) => prevKey && prevKey + 1);
    } else {
      setSelectedStudent(null);
      setSearchString('');
      setSelectedRowKeys([]);
    }
  }, [isModalOpen]);

  const handleLoadMoreOption = (event: any) => {
    event.stopPropagation();
    if (hasNextPage) {
      fetchNextPage();
    }
  };

  const studentData = [
    ...(flattedStudentData?.map((item: any) => ({
      label: `${item?.Student?.firstName} ${item?.Student?.lastName} (${item?.username})`,
      value: item?.id,
      key: item?.id,
    })) || []),
    // Hardcoded option
    ...(hasNextPage
      ? [
          {
            label: (
              <div className="flex justify-start items-start w-full">
                <Button
                  type="link"
                  onClick={(event) => handleLoadMoreOption(event)}
                  className="w-full"
                >
                  {StudentLoading || StudentIsRefetching
                    ? 'Loading...'
                    : 'Load More'}
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];

  const handelStudentChange = (val: number) => {
    setSelectedStudent(val);
  };

  const handleSearch = (value: string) => {
    setSearchString(value);
  };

  // Create a query client instance
  const queryClient = useQueryClient();

  // Function to refetch and clear cache
  const refetchWithClearCache = async () => {
    // Reset the state of the 'getSlots' query
    await queryClient.resetQueries([
      'getSlots',
      userId || teacherId,
      selectedStudent,
      skip,
      pageSize,
      isModalOpen,
    ]);

    // Refetch the query
    refetch();
  };

  return (
    <Modal
      key={modalKey}
      width="78%"
      open={isModalOpen}
      onOk={handleOk}
      onCancel={handleCancel}
      okButtonProps={{
        disabled: isLoading,
        loading: isLoading,
      }}
      closable={false}
      okText="Transfer"
    >
      <div className="flex justify-between items-center w-full  mb-[10px] ">
        <div className="flex justify-start items-center w-full text-[18px] font-[700] text-text_color ">
          Transfer Classes
          <Button
            className="flex justify-center items-center h-[30px] !w-[30px] rounded-full ml-2"
            type="primary"
            icon={
              <Image alt="" preview={false} src="/assets/icons/refresh.svg" />
            }
            onClick={() => refetchWithClearCache()}
          />
        </div>
        <div className="flex justify-end items-center w-full  ">
          <Button
            className="flex justify-center items-center hover:!bg-close_btn_color hover:!border-close_btn_color hover:!text-[#fff] bg-transparent w-[30px] h-[30px] cursor-pointer"
            onClick={handleCancel}
          >
            <CloseOutlined />
          </Button>
        </div>
      </div>
      {!reason && (
        <div className="w-full flex justify-end ">
          <div className="w-[180px] mr-[10px] mb-[10px] ">
            <Form form={selectStudentForm}>
              <Form.Item name="selectedStudent">
                <Select
                  placeholder="Select Student"
                  style={{ width: '100%', height: '40px' }}
                  options={studentData}
                  loading={StudentLoading}
                  onSearch={(e) => handleSearch(e)}
                  onChange={handelStudentChange}
                  allowClear
                  showSearch
                  filterOption={false}
                />
              </Form.Item>
            </Form>
          </div>
        </div>
      )}
      <TransferClassesTable
        form={form}
        reason={reason}
        selectedStudent={selectedStudent}
        slotsLoading={slotsLoading}
        isRefetching={isRefetching}
        setSelectedRowKeys={setSelectedRowKeys}
        setSlots={setSlots}
        selectedRowKeys={selectedRowKeys}
        slots={slots}
        slotsData={flattedSlotData}
        pageSize={pageSize}
        handlePagenation={handlePagenation}
        getbySlots={slotsData}
        setEndDate={setEndDate}
        endDate={endDate}
      />
    </Modal>
  );
}

TransferClassesModal.defaultProps = {
  teacherId: 0,
  teacherRole: '',
  reason: undefined,
};

export default TransferClassesModal;
