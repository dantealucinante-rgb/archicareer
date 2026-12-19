"use client";

import { useState } from "react";
import styles from "@/app/(marketing)/landing.module.css";

interface JobFilterFormProps {
    type: string;
    location: string;
    pay: string;
    sort: string;
    search: string;
}

export default function JobFilterForm({ type, location, pay, sort, search }: JobFilterFormProps) {
    const [open, setOpen] = useState(false);
    const active = [type, location, pay].filter(Boolean).length;
    return (
        <>
            <form method="get" className={styles.jobFilterBar} onChange={(e) => { const f = e.target.form; if (f) f.requestSubmit(); }}>
                <div className={styles.jobFilterGroup}>
                    <select name="type" defaultValue={type} className={styles.jobFilterSelect}>
                        <option value="">Job Type</option>
                        <option value="internship">Internships</option>
                        <option value="job">Jobs</option>
                        <option value="competition">Competitions</option>
                    </select>
                </div>
                <div className={styles.jobFilterGroup}>
                    <input name="location" defaultValue={location} placeholder="Location" className={styles.jobFilterInput} />
                </div>
                <div className={styles.jobFilterGroup}>
                    <select name="pay" defaultValue={pay} className={styles.jobFilterSelect}>
                        <option value="">Salary</option>
                        <option value="paid">Paid</option>
                        <option value="unpaid">Unpaid</option>
                        <option value="not_disclosed">Not disclosed</option>
                    </select>
                </div>
                <div className={styles.jobFilterGroup}>
                    <select name="sort" defaultValue={sort} className={styles.jobFilterSelect}>
                        <option value="newest">Newest</option>
                        <option value="oldest">Oldest</option>
                    </select>
                </div>
                <div className={styles.jobFilterGroup}>
                    <input name="search" defaultValue={search} placeholder="Search" className={styles.jobFilterInput} />
                </div>
                {active > 0 && <LinkClear />}
            </form>
            <button type="button" className={styles.jobFilterMobileBtn} onClick={() => setOpen(true)}>
                Filter{active > 0 ? ` (${active})` : ""}
            </button>
            {open && (
                <div className={styles.jobFilterDrawer} onClick={() => setOpen(false)}>
                    <div className={styles.jobFilterDrawerPanel} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.jobFilterDrawerHead}>
                            <strong>Filters</strong>
                            <button type="button" onClick={() => setOpen(false)}>×</button>
                        </div>
                        <form method="get" className={styles.jobFilterDrawerForm}>
                            <select name="type" defaultValue={type} className={styles.jobFilterSelect}>
                                <option value="">Job Type</option>
                                <option value="internship">Internships</option>
                                <option value="job">Jobs</option>
                                <option value="competition">Competitions</option>
                            </select>
                            <input name="location" defaultValue={location} placeholder="Location" className={styles.jobFilterInput} />
                            <select name="pay" defaultValue={pay} className={styles.jobFilterSelect}>
                                <option value="">Salary</option>
                                <option value="paid">Paid</option>
                                <option value="unpaid">Unpaid</option>
                                <option value="not_disclosed">Not disclosed</option>
                            </select>
                            <select name="sort" defaultValue={sort} className={styles.jobFilterSelect}>
                                <option value="newest">Newest</option>
                                <option value="oldest">Oldest</option>
                            </select>
                            <input name="search" defaultValue={search} placeholder="Search" className={styles.jobFilterInput} />
                            <div className={styles.jobFilterDrawerActions}>
                                <a href="/jobs" className={styles.jobBrowse}>Clear</a>
                                <button type="submit" className={styles.jobBrowse}>Apply</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}

function LinkClear() {
    return <a href="/jobs" className={styles.jobClearFilters}>Clear</a>;
}
