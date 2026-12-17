    const regexDate = /(\d{4})-(\d{2})-(\d{2})/;                                                                                                    
    const str = "Hôm nay là ngày 2026-10-12 nhé";                                                                                                   
                                                                                                                                                    
    const result = regexDate.exec(str);                                                                                                             
                                                                                                                                                    
    console.log(result);  