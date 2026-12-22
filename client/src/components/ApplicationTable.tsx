"use client"
import React, { useState } from "react";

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
import type { ExtendedNode } from '@table-library/react-table-library/types/table';
import InfoCard from './InfoCard';
import { Loader2, PenBox } from 'lucide-react';

import { ConfirmActionDialog } from "./ConfirmActionDialog";
import Link from "next/link";
import useApproveApplication from "@/hooks/applications/useApproveApplication";
import useCancelApplication from "@/hooks/applications/useCancelApplication";
import useCloseApplication from "@/hooks/applications/useCloseApplication";
import useDeclineApplications from "@/hooks/applications/useDeclineApplications";
import useDeleteApplications from "@/hooks/applications/useDeleteApplications";
import type { ApplicationWithDay } from "./ApplicationList";
import type { Role } from "@/utils/types";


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
type ApplicationTableProps = { applications: ApplicationWithDay[]; userType: Role };

const ApplicationTable = ({ applications, userType }: ApplicationTableProps) => {

    const { mutate: approveApplication, isPending } = useApproveApplication()
    // tenant: deletes; manager: declines
    const { mutate: cancelApplication, isPending: isCanclePending } = useCancelApplication()
    const { mutate: closeApplication, isPending: isClosePending } = useCloseApplication()
    const { mutate: deleteApplications, isPending: isdeleteMultiplePending } = useDeleteApplications()
    const { mutate: declineApplications, isPending: isdeclineMultiplePending } = useDeclineApplications()

    const [dialogOpen, setDialogOpen] = useState({ open: false, type: "" })

    const acceptApplication = (applicationId: number) => approveApplication(applicationId)

    const cancleApp = (applicationId: number) => {
        cancelApplication(applicationId)
        setDialogOpen({ open: false, type: "" })
    }

    const closeApp = (applicationId: number) => {
        closeApplication(applicationId)
        setDialogOpen({ open: false, type: "" })
    }

    const deleteMultipleApp = (ids: (string | number)[]) => {
        deleteApplications(ids.map(Number), { onSuccess: () => select.fns.onRemoveAll() })
    }

    const declineMultipleApp = (ids: (string | number)[]) => {
        declineApplications(ids.map(Number), { onSuccess: () => select.fns.onRemoveAll() })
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
                            <InfoCard title="Cancel Applications" paragraph1="Cancel multiple applications">
                                <div>
                                    <button
                                        onClick={() => setDialogOpen({ open: true, type: "decline-multiple" })}
                                        className={`px-1.5 py-0.5 border-2 border-red-400 text-red-500 flex gap-1 cursor-pointer items-center rounded text-[12px]`}>
                                        Decline {isdeclineMultiplePending ? <Loader2 className="transform animate-spin" size={13} /> : ""}
                                    </button>
                                    {(dialogOpen.open && dialogOpen.type === "decline-multiple") && <ConfirmActionDialog
                                        state={{ open: dialogOpen.open, action: setDialogOpen }}
                                        text={{ header: "Decline Applications", description: "Declining applications will remove it from your list permanently." }}
                                        action={() => declineMultipleApp(select.state.ids)} />}
                                </div>
                            </InfoCard>
                        </div>
                    }
                </div>
            }
            <div style={{ width: '100%', overflowX: 'auto', }} className='sand-500 text-sm md:text-base'>
                <Table data={data} theme={theme} select={select} pagination={pagination} style={{ width: '100%', minWidth: '600px' }}>
                    {(tableList: ExtendedNode<ApplicationWithDay>[]) => {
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
                                                            <InfoCard paragraph1='Agent has not approved your application yet. Wait for approval or cancel application.'>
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
                                                                <button className={`px-1 py-0.5 bg-secondary-800  flex gap-1 items-center text-primary-800 rounded text-[10px]`}>
                                                                    {item.status}
                                                                </button>
                                                            </InfoCard>
                                                        }
                                                    </div>
                                                )}

                                                {userType === "manager" &&
                                                    <div className='flex'>
                                                        {item.status === "Approved" &&
                                                            <InfoCard title="Approved Application" paragraph1="You have accepted this application." paragraph2="Tenant will be notified of your decision.">
                                                                <span className={`px-1.5 py-0.5 bg-green-600 border-green-600 border-2 flex gap-1 items-center text-white rounded text-[10px]`}>
                                                                    {item.status}
                                                                </span>
                                                            </InfoCard>}
                                                        {item.status === "Pending" &&
                                                            <InfoCard title="Pending Application" paragraph1="Accept application to see tenant contacts. Tenant will also be notified of your decision.">
                                                                <span className={`px-1.5 py-0.5 bg-blue-400 border-blue-400 border-2 flex gap-1 items-center text-white rounded text-[10px]`}>
                                                                    {item.status}
                                                                </span>
                                                            </InfoCard>}
                                                        {item.status === "Closed" &&
                                                            <InfoCard title="Closed Application" paragraph1="This property is no longer in the open market.">
                                                                <span className={`px-1.5 py-0.5 bg-secondary-800  flex gap-1 items-center text-primary-800 rounded text-[10px]`}>
                                                                    {item.status}
                                                                </span>
                                                            </InfoCard>}

                                                    </div>}
                                            </Cell>
                                            <Cell>{
                                                userType === "manager" ?
                                                    (<InfoCard paragraph1={`Name: ${item.name}`} paragraph2={`Phone: ${item.phoneNumber || "shown after approval"}`} paragraph3={`Email: ${item.email || "shown after approval"}`}>
                                                        <div>{item.phoneNumber || "After approval"}</div>
                                                    </InfoCard>)
                                                    :
                                                    <InfoCard paragraph1={`Name: ${item.property.manager.firstName + " " + item.property.manager.lastName}`} paragraph2={`Phone: ${item.property.manager.phone || "shown after approval"}`} paragraph3={`Email: ${item.property.manager.email || "shown after approval"}`}>
                                                        <div>{item.property.manager.phone || "After approval"}</div>
                                                    </InfoCard>
                                            }
                                            </Cell>
                                            <Cell>
                                                {/* button */}
                                                {userType === "tenant" && (
                                                    <div className="flex gap-3 items-center mt-4">
                                                        {(item.status === "Pending" || item.status === "Approved") &&
                                                            <InfoCard title="Cancel Application" paragraph1='Will remove application from your applications list permanently, and agent will no longer be able to view it.'>
                                                                <button
                                                                    onClick={() => setDialogOpen({ open: true, type: "cancle" })}
                                                                    className={`px-1.5 py-0.5 border-2 border-red-400 text-red-500 flex gap-1 cursor-pointer items-center rounded text-[10px]`}
                                                                >
                                                                    Cancel {isCanclePending ? <Loader2 size={14} className="transform animate-spin" /> : ""}
                                                                </button>
                                                            </InfoCard>

                                                        }
                                                        {(dialogOpen.open && dialogOpen.type === "cancle") && <ConfirmActionDialog
                                                            state={{ open: dialogOpen.open, action: setDialogOpen }}
                                                            text={{ header: "Cancel Application", description: "Cancelling application will delete it and agent will no longer be able to view it." }}
                                                            action={() => cancleApp(item.id)} />}

                                                        {item.status === "Denied" &&
                                                            <InfoCard title="Delete Application" paragraph1="Delete application to remove it permanently from your application list">
                                                                <button
                                                                    onClick={() => cancleApp(item.id)}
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
                                                                onClick={() => acceptApplication(item.id)}
                                                                className={`px-1.5 py-0.5 bg-secondary-800 cursor-pointer border-2 border-secondary-800 flex gap-1 items-center text-primary-800 rounded-md text-[11px]`}
                                                            >
                                                                Accept {isPending ? <Loader2 className="transform animate-spin" size={13} /> : ""}
                                                            </button>
                                                        )}

                                                        {item.status === "Approved" && (
                                                            <>
                                                                <div>
                                                                    <button
                                                                        onClick={() => setDialogOpen({ open: true, type: "close" })}
                                                                        className={`px-1.5 py-0.5 bg-primary-700 cursor-pointer border-primary-700 border-2 flex gap-1 items-center text-white rounded-md text-[12px]`}>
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
                                                                        className={`px-1.5 py-0.5 border-2 border-red-400 text-red-500 flex gap-1 cursor-pointer items-center rounded-md text-[11px]`}>
                                                                        Decline {isCanclePending ? <Loader2 className="transform animate-spin" size={13} /> : ""}
                                                                    </button>
                                                                    {(dialogOpen.open && dialogOpen.type === "decline") && <ConfirmActionDialog
                                                                        state={{ open: dialogOpen.open, action: setDialogOpen }}
                                                                        text={{ header: "Decline Application", description: "Declining application will remove it from your list permanently." }}
                                                                        action={() => cancleApp(item.id)} />}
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
                    {pagination.state.getPages(data.nodes || []).map((_: unknown, index: number) => (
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