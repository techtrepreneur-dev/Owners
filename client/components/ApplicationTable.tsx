import React, { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { approveApplication, cancleApplication, closeApplication, declineMultipleApplication, deleteMultipleApplication } from "@/lib/actions/application";

import {
    Table,
    Header,
    HeaderRow,
    HeaderCell,
    Body,
    Row,
    Cell
} from '@table-library/react-table-library/table';
import { useRowSelect } from '@table-library/react-table-library/select';
import { usePagination } from '@table-library/react-table-library/pagination';
import { useTheme } from '@table-library/react-table-library/theme';
import InfoCard from './InfoCard';
import { Loader2, Pen, PenBox, XCircle } from 'lucide-react';

import { toast } from "sonner";
import { ConfirmActionDialog } from "./ConfirmActionDialog";
import { useRouter } from "next/navigation";
import InfoBox from "./InfoBox";
import { useAppSelector } from "@/state/store";
import Link from "next/link";


const customTheme = {
    Table: `
    border-collapse: separate;
    border-spacing: 0;
    min-width: 8000px;
    border: 1px solid #e2e8f0;
    border-radius: 0px 0px 8px 8px;
  `,
    HeaderRow: `
    background-color: #f8fafc;
  `,
    HeaderCell: `
    color: #475569;
    font-weight: 600;
    padding: 12px 0px 12px 12px;
    border-bottom: 2px solid #e2e8f0;
    text-align: left;
    width:100%;
  `,
    Row: `
    &:hover {
      background-color: #fcfcfc;
      cursor:noemal
    }
  `,
    BaseCell: `
    padding: 12px 0px 12px 12px;
    font-size: 14px;
    border-bottom: 1px solid #cbd5e1;
    width:100%;
    overflow:auto;

  `,
};
const ApplicationTable = ({ applications, userType }) => {


    const [state, action, isPending] = useActionState(approveApplication, null)
    const [cancleState, cancleAction, isCanclePending] = useActionState(cancleApplication, null)
    const [closeState, closeAction, isClosePending] = useActionState(closeApplication, null)
    const [deleteMultipleState, deleteMultipleAction, isdeleteMultiplePending] = useActionState(deleteMultipleApplication, null)
    const [declineMultipleState, declineMultipleAction, isdeclineMultiplePending] = useActionState(declineMultipleApplication, null)

    const [dialogOpen, setDialogOpen] = useState({ open: false, type: "" })

    const router = useRouter()
    const isToggleInfo = useAppSelector((state) => state.global.toggleInfo);

    // const contactPerson =
    //     userType === "manager" ? application.tenant : application.property.manager;

    // const dateObject = new Date(application.createdAt);
    // const dateTime = dateObject.toLocaleTimeString('en-US', {
    //     year: 'numeric',
    //     month: 'short',  // "Jan", "Feb", "Jun", etc.
    //     day: '2-digit',   // "01", "02", etc.
    //     hour: '2-digit',  // "16"
    //     minute: '2-digit',// "19"
    //     hour12: false     // Use true for AM/PM
    // });

    const handledStateRef = useRef<typeof state>(null);
    useEffect(() => {
        // Only trigger if state exists and hasn't been processed yet
        if (state && handledStateRef.current !== state) {
            handledStateRef.current = state; // Mark current state object as processed

            if (state?.success) {
                toast.success("Application approved", {
                    duration: Infinity,
                    action: {
                        label: "X",
                        onClick: () => { }
                    },
                })
            } else if (state.error) {
                toast.error(state.error)
            }
        }
    }, [state])

    useEffect(() => {
        if (cancleState?.success) {
            toast.success(`Application ${userType === "tenant" ? "Deleted" : "Declined"} `, {
                action: {
                    label: "x",
                    onClick: () => { }
                },
            })
        }
    }, [cancleState])

    useEffect(() => {
        if (closeState?.success) {
            toast.success(`Application closed`, {
                action: {
                    label: "x",
                    onClick: () => { }
                },
            })
        }
    }, [closeState])

    useEffect(() => {
        if (deleteMultipleState?.success) {
            toast.success(`Applications deleted`, {
                action: {
                    label: "x",
                    onClick: () => { }
                },
            })
        }
    }, [deleteMultipleState])


    useEffect(() => {
        if (declineMultipleState?.success) {
            toast.success(`Applications declined`, {
                action: {
                    label: "x",
                    onClick: () => { }
                },
            })
        }
    }, [declineMultipleState])


    const acceptApplication = async (applicationId: string, propertyId: string) => {
        startTransition(() => {
            action({ id: applicationId, propertyId })
        })
    }

    const cancleApp = async (applicationId: string, user: string) => {
        startTransition(() => {
            cancleAction({ id: applicationId, userType: user })
        })
        setDialogOpen({ open: false, type: "" })
    }

    const closeApp = async (applicationId: string) => {
        startTransition(() => {
            closeAction(applicationId)
        })
        setDialogOpen({ open: false, type: "" })
    }


    const deleteMultipleApp = async (ids) => {
        startTransition(() => {
            deleteMultipleAction(ids)
        })
    }

    const declineMultipleApp = async (ids) => {
        startTransition(() => {
            declineMultipleAction(ids)
        })
        setDialogOpen({ open: false, type: "" })
    }

    const data = { nodes: applications || [] };
    const theme = useTheme(customTheme);
    const select = useRowSelect(data);

    const pagination = usePagination(data, {
        state: {
            page: 0,
            size: 3,
        },
    });



    return (
        <div className="mt-10">
            {select.state.ids.length > 0 &&
                <div>
                    {userType === 'tenant' &&
                        <div className="flex justify-end items-center pt-3 pb-1 p-5 bg-[#f8fafc] border border-[#e2e8f0] rounded-tl-lg rounded-tr-lg">
                            <InfoCard title="Delete Applications" paragraph1="Delete multiple appliation">
                                <button
                                    onClick={() => deleteMultipleApp(select.state.ids)}
                                    className={`px-1.5 py-0.5 border-2  border-primary-300  bg-primary-300 flex gap-1 cursor-pointer items-center rounded text-[11px]`}
                                >
                                    Delete {isdeleteMultiplePending ? <Loader2 size={14} className="transform animate-spin" /> : ""}
                                </button>
                            </InfoCard>
                        </div>
                    }
                    {userType === 'manager' &&
                        <div className="flex justify-end items-center pt-3 pb-1 p-5 bg-[#f8fafc] border border-[#e2e8f0] rounded-tl-lg rounded-tr-lg">
                            <InfoCard title="Cancle Applications" paragraph1="Cancle multiple appliations">
                                <div>
                                    <button
                                        onClick={() => setDialogOpen({ open: true, type: "decline-multiple" })}
                                        className={`px-1.5 py-0.5 border-2 border-red-400 text-red-500 flex gap-1 cursor-pointer items-center rounded text-[12px]`}>
                                        Decline {isdeclineMultiplePending ? <Loader2 className="transform animate-spin" size={13} /> : ""}
                                    </button>
                                    {(dialogOpen.open && dialogOpen.type === "decline-multiple") && <ConfirmActionDialog
                                        state={{ open: dialogOpen.open, action: setDialogOpen }}
                                        text={{ header: "Decline Applications", description: "Decling applications will remove it from your list permanently." }}
                                        action={() => declineMultipleApp(select.state.ids)} />}
                                </div>
                            </InfoCard>
                        </div>
                    }
                </div>
            }
            <div style={{ width: '100%', overflowX: 'auto', }} className='sand-500 text-sm md:text-base'>
                <Table data={data} theme={theme} select={select} pagination={pagination} style={{ width: '100%', minWidth: '600px' }}>
                    {(tableList) => {
                        // 1. Calculate if all items on the CURRENT page are selected
                        const isAllPageSelected =
                            tableList.length > 0 &&
                            tableList.every((item) => select.state.ids.includes(item.id));

                        // 2. Calculate if some (but not all) items on the CURRENT page are selected
                        const isSomePageSelected = tableList.some((item) =>
                            select.state.ids.includes(item.id)
                        );
                        const isHalfPageSelected = isSomePageSelected && !isAllPageSelected;

                        // 3. Custom handler to toggle only the current page's rows
                        const handleTogglePageAll = () => {
                            if (isAllPageSelected) {
                                // Deselect all items on the current page
                                tableList.forEach((item) => {
                                    if (select.state.ids.includes(item.id)) {
                                        select.fns.onToggleById(item.id);
                                    }
                                });
                            } else {
                                // Select all items on the current page that aren't already selected
                                tableList.forEach((item) => {
                                    if (!select.state.ids.includes(item.id)) {
                                        select.fns.onToggleById(item.id);
                                    }
                                });
                            }
                        };
                        return (
                            <>
                                <Header>
                                    <HeaderRow>
                                        <HeaderCell>
                                            {/* Master Checkbox bound to the current page state */}
                                            <input
                                                className='h-3.5 w-3.5'
                                                type="checkbox"
                                                checked={isAllPageSelected}
                                                ref={(input) => {
                                                    if (input) input.indeterminate = isHalfPageSelected;
                                                }}
                                                onChange={handleTogglePageAll}
                                            />
                                        </HeaderCell>
                                        <HeaderCell>Name</HeaderCell>
                                        <HeaderCell>Address</HeaderCell>
                                        {/* <HeaderCell>Date</HeaderCell> */}
                                        <HeaderCell>Fees/Total</HeaderCell>
                                        <HeaderCell>Status</HeaderCell>
                                        <HeaderCell>{userType === "tenant" ? "Agent" : "Tenant"} Contact</HeaderCell>
                                        <HeaderCell>Action</HeaderCell>
                                        {userType === "tenant" && <HeaderCell>Edit</HeaderCell>}
                                    </HeaderRow>
                                </Header>

                                <Body>
                                    {tableList.map((item) => (
                                        <Row key={item.id} item={item} select={select}>
                                            <Cell>
                                                <input
                                                    className='h-3.5 w-3.5'
                                                    type="checkbox"
                                                    checked={select.state.ids.includes(item.id)}
                                                    onChange={() => select.fns.onToggleById(item.id)}
                                                />
                                            </Cell>
                                            <Cell>{item.property.name}</Cell>
                                            <Cell>
                                                <InfoCard
                                                    paragraph1={`Address: ${item.property.location.address}`}
                                                    paragraph2={`City: ${item.property.location.city}`}
                                                    paragraph3={`State: ${item.property.location.state}`}
                                                >
                                                    <div>{item.property.location.address.length > 7 ? item.property.location.address.slice(0, 7) + '...' : item.property.location.address}</div>
                                                </InfoCard>
                                            </Cell>
                                            <Cell>
                                                <InfoCard
                                                    paragraph1={`Monthly: #${item.property.pricePerMonth}`}
                                                    paragraph2={`Others: #${item.property.otherFees}`}
                                                    paragraph3={`Total: #${item.property.totalFee}`}
                                                    width='32'
                                                >
                                                    <div> {item.property.totalFee}</div>
                                                </InfoCard>
                                            </Cell>
                                            <Cell>
                                                {/* status */}
                                                {userType === "tenant" && (
                                                    <div className="flex gap-5 items-center mt-4">
                                                        {item.status === "Approved" &&
                                                            <InfoCard paragraph1='Agent has approved your application. You can now make contact'>
                                                                <span className={`px-1 py-0.5 bg-green-600 border-green-600 border-2 flex gap-1 items-center text-white rounded text-[10px]`}>
                                                                    {item.status}
                                                                </span>
                                                            </InfoCard>
                                                        }
                                                        {item.status === "Pending" &&
                                                            <InfoCard paragraph1='Agent has not approved your application yet. Wait for approval or cancle application.'>
                                                                <span className={`px-1 py-0.5 bg-blue-400 border-blue-400 border-2 flex gap-1 items-center text-white rounded text-[10px]`}>
                                                                    {item.status}
                                                                </span>
                                                            </InfoCard>
                                                        }
                                                        {item.status === "Denied" &&
                                                            <InfoCard paragraph1='Agent did not approve/has denied your application.'>
                                                                <span className={`px-1 py-0.5 bg-red-400 border-red-400 border-2 flex gap-1 items-center text-white rounded text-[10px]`}>
                                                                    {item.status}
                                                                </span>
                                                            </InfoCard>

                                                        }
                                                        {item.status === "Closed" &&
                                                            <InfoCard paragraph1="You're the new temporary owner of this property">
                                                                <button className={`px-1 py-0.5 bg-secondary-800  flex gap-1 items-center text-white rounded text-[10px]`}>
                                                                    {item.status}
                                                                </button>
                                                            </InfoCard>
                                                        }
                                                    </div>
                                                )}

                                                {userType === "manager" &&
                                                    <div className='flex'>
                                                        {item.status === "Approved" &&
                                                            <InfoCard title="Approved Application" paragraph1="You have accepted this application." paragraph2="Tenent will be notified of your decision.">
                                                                <span className={`px-1.5 py-0.5 bg-green-600 border-green-600 border-2 flex gap-1 items-center text-white rounded text-[10px]`}>
                                                                    {item.status}
                                                                </span>
                                                            </InfoCard>}
                                                        {item.status === "Pending" &&
                                                            <InfoCard title="Pending Application" paragraph1="Accept application to see tenent contacts. Tenant will also be notified of you decision.">
                                                                <span className={`px-1.5 py-0.5 bg-blue-400 border-blue-400 border-2 flex gap-1 items-center text-white rounded text-[10px]`}>
                                                                    {item.status}
                                                                </span>
                                                            </InfoCard>}
                                                        {item.status === "Closed" &&
                                                            <InfoCard title="Closed Application" paragraph1="This property is no longer in the open market.">
                                                                <span className={`px-1.5 py-0.5 bg-secondary-800  flex gap-1 items-center text-white rounded text-[10px]`}>
                                                                    {item.status}
                                                                </span>
                                                            </InfoCard>}

                                                    </div>}
                                            </Cell>
                                            <Cell>{
                                                userType === "manager" ?
                                                    (<InfoCard paragraph1={`Name: ${item.name}`} paragraph2={`Phone: ${item.phoneNumber}`} paragraph3={`Phone: ${item.email}`}>
                                                        <div>{item.phoneNumber}</div>
                                                    </InfoCard>)
                                                    :
                                                    <InfoCard paragraph1={`Name: ${item.property.manager.firstName + " " + item.property.manager.lastName}`} paragraph2={`Phone: ${item.property.manager.phone}`} paragraph3={`Phone: ${item.property.manager.email}`}>
                                                        <div>{item.property.manager.phone}</div>
                                                    </InfoCard>
                                            }
                                            </Cell>
                                            <Cell>
                                                {/* button */}
                                                {userType === "tenant" && (
                                                    <div className="flex gap-3 items-center mt-4">
                                                        {(item.status === "Pending" || item.status === "Approved") &&
                                                            <InfoCard title="Cancle Application" paragraph1='Will remove application from your applications list permanently, and agent will no longer be able to view it.'>
                                                                <button
                                                                    onClick={() => setDialogOpen({ open: true, type: "cancle" })}
                                                                    className={`px-1.5 py-0.5 border-2 border-red-400 text-red-500 flex gap-1 cursor-pointer items-center rounded text-[10px]`}
                                                                >
                                                                    Cancle {isCanclePending ? <Loader2 size={14} className="transform animate-spin" /> : ""}
                                                                </button>
                                                            </InfoCard>

                                                        }
                                                        {(dialogOpen.open && dialogOpen.type === "cancle") && <ConfirmActionDialog
                                                            state={{ open: dialogOpen.open, action: setDialogOpen }}
                                                            text={{ header: "Cancle Application", description: "Cancling application will delete it and agent will no longer be able to view it." }}
                                                            action={() => cancleApp(item.id, userType)} />}

                                                        {item.status === "Denied" &&
                                                            <InfoCard title="Delete Application" paragraph1="Delete application to remove it permanently from your application list">
                                                                <button
                                                                    onClick={() => cancleApp(item.id, userType)}
                                                                    className={`px-1.5 py-0.5 border-2  border-primary-300  bg-primary-300 flex gap-1 cursor-pointer items-center rounded text-[10px]`}
                                                                >
                                                                    Delete {isCanclePending ? <Loader2 size={14} className="transform animate-spin" /> : ""}
                                                                </button>
                                                            </InfoCard>
                                                        }
                                                    </div>
                                                )}

                                                {userType === "manager" && (
                                                    <div className="flex flex-col md:flex-row gap-2 mt-1 mb-3">
                                                        {(item.status !== "Approved" && item.status !== "Closed") && (
                                                            <button
                                                                onClick={() => acceptApplication(item.id, item.propertyId)}
                                                                className={`px-1.5 py-0.5 bg-secondary-800 cursor-pointer border-2 border-secondary-800 flex gap-1 items-center text-white rounded text-[10px]`}
                                                            >
                                                                Accept {isPending ? <Loader2 className="transform animate-spin" size={13} /> : ""}
                                                            </button>
                                                        )}

                                                        {item.status === "Approved" && (
                                                            <>
                                                                <div>
                                                                    <button
                                                                        onClick={() => setDialogOpen({ open: true, type: "close" })}
                                                                        className={`px-1.5 py-0.5 bg-primary-700 cursor-pointer border-2 border-secondary-800 flex gap-1 items-center text-white rounded text-[12px]`}>
                                                                        Close  {isClosePending ? <Loader2 className="transform animate-spin" size={13} /> : ""}
                                                                    </button>
                                                                    {(dialogOpen.open && dialogOpen.type === "close") && <ConfirmActionDialog
                                                                        state={{ open: dialogOpen.open, action: setDialogOpen }}
                                                                        text={{ header: "Close Application", description: "Closing application will remove your property from the market listing and decline other Pending/Approved applications for this property" }}
                                                                        action={() => closeApp(item.id)} />}
                                                                </div>
                                                            </>
                                                        )}

                                                        {item.status !== "Closed" && (
                                                            <>
                                                                <div>
                                                                    <button
                                                                        onClick={() => setDialogOpen({ open: true, type: "decline" })}
                                                                        className={`px-1.5 py-0.5 border-2 border-red-400 text-red-500 flex gap-1 cursor-pointer items-center rounded text-[12px]`}>
                                                                        Decline {isCanclePending ? <Loader2 className="transform animate-spin" size={13} /> : ""}
                                                                    </button>
                                                                    {(dialogOpen.open && dialogOpen.type === "decline") && <ConfirmActionDialog
                                                                        state={{ open: dialogOpen.open, action: setDialogOpen }}
                                                                        text={{ header: "Decline Application", description: "Decling application will remove it from your list permanently." }}
                                                                        action={() => cancleApp(item.id, userType)} />}
                                                                </div>
                                                            </>)
                                                        }
                                                    </div>
                                                )}
                                            </Cell>
                                            {userType === "tenant" &&
                                                <Cell>
                                                    <Link href={`edit-application/${item.id}`} > <PenBox size={18} className="cursor-pointer" /></Link>
                                                </Cell>
                                            }
                                        </Row>
                                    ))}
                                </Body >
                            </>
                        );
                    }}
                </Table>
            </div>
            {/* Pagination Controls */}
            <div className='flex justify-between mt-5 sand-500 font-semibold text-sm'>
                <span>Total Pages: {pagination.state.getTotalPages(data.nodes || [])}</span>
                <div>
                    Page:{' '}
                    {pagination.state.getPages(data.nodes || []).map((_, index) => (
                        <button
                            key={index}
                            type="button"
                            style={{
                                fontWeight: pagination.state.page === index ? 'bold' : 'normal',
                                color: pagination.state.page === index ? '#F6C928' : '',
                                margin: '0 6px',
                                cursor: 'pointer'
                            }}
                            onClick={() => pagination.fns.onSetPage(index)}
                        >
                            {index + 1}
                        </button>
                    ))}
                </div>
            </div>
        </div>


    );
};

export default ApplicationTable;