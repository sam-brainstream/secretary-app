import { ChevronLeft, ChevronRight } from "lucide-react";
import React from "react";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from "~/components/ui/pagination";
import { cn } from "~/lib/utils";

type VoiceNoteListPaginationProps = {
  totalPages: number;
  currentPage: number;
  setCurrentPage: (page: number) => void;
};

const VoiceNoteListPagination: React.FC<VoiceNoteListPaginationProps> = ({
  totalPages,
  currentPage,
  setCurrentPage,
}) => {
  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem key={currentPage}>
          <PaginationLink
            size={"link"}
            className={cn(currentPage !== 1 && "cursor-pointer")}
            isActive={false}
            onClick={() => {
              if (currentPage !== 1) {
                setCurrentPage(currentPage - 1);
              }
            }}
          >
            <ChevronLeft />
          </PaginationLink>
        </PaginationItem>
        <PaginationItem key={currentPage}>
          <PaginationLink size={"link"}>{currentPage}</PaginationLink>
        </PaginationItem>
        <PaginationItem key={currentPage}>
          <PaginationLink
            size={"link"}
            className={cn(currentPage !== totalPages && "cursor-pointer")}
            isActive={false}
            onClick={() => {
              if (currentPage !== totalPages) {
                setCurrentPage(currentPage + 1);
              }
            }}
          >
            <ChevronRight />
          </PaginationLink>
        </PaginationItem>
        {/* {Array.from({ length: totalPages }).map((_, index) => (
          <PaginationItem key={index}>
            <PaginationLink
              isActive={index + 1 === currentPage}
              onClick={() => setCurrentPage(index + 1)}
            >
              {index + 1}
            </PaginationLink>
          </PaginationItem>
        ))} */}
      </PaginationContent>
    </Pagination>
  );
};

export default VoiceNoteListPagination;
